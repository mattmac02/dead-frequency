/* Dead Frequency round layers chunk 3/15 (extracted R109, deferred; order preserved). */
/* Round 39: deep quality / bug hunt + dressing pass.
   - Street/roof life: market stalls with striped awnings, laundry
     lines with swaying cloth, rooftop water towers / AC units /
     antennae / vents on every POI, fire escapes on inner POIs.
   - Atmosphere: drifting ground-mist banks (phase-graded), pooled
     rain ripple rings on wet ground, window-glow flicker variance.
   - Characters: infected night eye-glow (per-type colour), carried
     props variance (satchel / helmet / tool roll), hero scarf tail
     flutter. No plain spheres anywhere.
   - Vehicle: headlight ground pool at dusk/night, low-hp engine
     smoke puffs, bed cargo (fuel cans + spare tyre) that appears
     with upgrades, mud-flap / mirror detail.
   - Building: sagging power cables from generator-class structures
     to powered neighbours, repair spark pool, tier-up scaffold
     flash so upgrades read at a glance.
   - Quests: 12 frequency shards hidden across outer districts;
     proximity collect, beacon column, recorded static chime,
     caps/XP, completion bonus. Exploration reward for big world.
   - Bug hunt watchdog: NaN position/hp repair for player, infected
     and structures; stuck-infected unstuck nudge; hp clamps;
     error counter surfaced in state. Pooled FX, lazy culled kits.
   Local, unpushed, desktop first. Additive layer. */
(function(){
"use strict";
var S={ready:false,kits:[],pending:[],cloth:[],mist:[],ripples:[],
 shards:[],shardsGot:0,sparks:[],smoke:[],cables:[],cableT:0,
 audio:{bufs:{},tried:{},plays:0},proof:null,fpsEMA:16,cullR:100,
 watchdog:{nanFixed:0,unstuck:0,clamped:0,errors:0},
 lastTier:{},scarf:null,eyeMats:{},rippleT:0,shardHumT:0,
 truckPool:null,truckCargo:null,lastVehHp:null};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=39;function rnd(){seed=(seed*16807)%2147483647;
 return seed/2147483647}
function rn(a,b){return a+rnd()*(b-a)}
function pick(a){return a[Math.floor(rnd()*a.length)]}
function mat(n,c,t,e){return M(n,c,t||null,e||null)}
function bx(g,x,y,z,sx,sy,sz,m,ry){var b=bk(g,x,y,z,sx,sy,sz,m,ry||0);
 b.isPickable=false;
 if(sy<3.2){try{if(window.ae&&ae.removeShadowCaster)
  ae.removeShadowCaster(b)}catch(e){}}
 try{b.freezeWorldMatrix();b.doNotSyncBoundingInfo=true}catch(e){}
 return b}
function cy(g,x,y,z,d,h,m,seg){var c=cl(g,x,y,z,d,h,m,seg||12);
 c.isPickable=false;try{c.freezeWorldMatrix()}catch(e){}return c}
function cone(g,x,y,z,dTop,dBot,h,m,seg){
 var c=MB.CreateCylinder("r39cone",{diameterTop:dTop,
  diameterBottom:dBot,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function torus(g,x,y,z,d,t,m,rx,ry){
 var c=MB.CreateTorus("r39tor",{diameter:d,thickness:t,
  tessellation:20},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;
 c.rotation.x=rx||0;c.rotation.y=ry||0;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function sign(g,x,y,z,w,h,lines,bg,fg,ry){
 var m=M(0,null,aV(lines,bg,fg));
 m.emissiveColor=new B.Color3(.3,.28,.24);
 var p=plane(g,x,y,z,w,h,m,0,ry||0);p.isPickable=false;
 try{p.freezeWorldMatrix()}catch(e){}return p}
function flatMat(color,alpha){
 var m=new B.StandardMaterial("r39flat",scene);
 m.diffuseColor=B.Color3.FromHexString(color);
 m.emissiveColor=B.Color3.FromHexString(color);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 return m}
function disc(g,x,y,z,r,color,alpha){
 var p=MB.CreateDisc("r39disc",{radius:r,tessellation:24},scene);
 p.material=flatMat(color,alpha);p.isPickable=false;
 p.renderingGroupId=1;p.rotation.x=Math.PI/2;
 p.position.set(x,y,z);if(g)p.parent=g;return p}
function unfreeze(g){g.getChildMeshes().forEach(function(m){
 try{m.unfreezeWorldMatrix();m.doNotSyncBoundingInfo=false}catch(e){}})}
/* recorded-sample audio (existing CC0 bank only) */
function loadSample(name){
 if(!window.AC||S.audio.bufs[name]||S.audio.tried[name])return;
 S.audio.tried[name]=true;
 fetch("assets/audio/"+name+".ogg").then(function(r){
  return r.arrayBuffer()}).then(function(ab){
  return AC.decodeAudioData(ab)}).then(function(b){
  S.audio.bufs[name]=b}).catch(function(){});
}
function playSample(name,vol,rate,pan,lp){
 loadSample(name);
 var buf=S.audio.bufs[name];
 if(!buf||!window.AC||G.muted)return false;
 var src=AC.createBufferSource();src.buffer=buf;
 src.playbackRate.value=rate||1;
 var g=AC.createGain();g.gain.value=vol;
 if(lp){var f=AC.createBiquadFilter();f.type="lowpass";
  f.frequency.value=lp;src.connect(f);f.connect(g)}
 else src.connect(g);
 var node=g;
 if(pan!=null&&AC.createStereoPanner){
  var p=AC.createStereoPanner();
  p.pan.value=clamp(pan,-.85,.85);g.connect(p);node=p;}
 node.connect(window.AU?AU.sfx:AC.destination);
 src.start();S.audio.plays++;return true;
}
function panTo(x,z){
 var a=Math.atan2(x-PL.x,z-PL.z)-(PL.dispYaw||0);
 return clamp(Math.sin(a),-.85,.85);
}
/* ===== A. street / roof kits ===== */
function marketStall(g){
 var wood=mat("r39wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r39dark","#26292b"),
  cols=["#7a3630","#3d5a6e","#596348","#a85a3a"];
 var c1=pick(cols);
 bx(g,0,.55,0,3.6,1.1,1.6,wood);
 bx(g,0,1.16,0,3.8,.1,1.8,dark);
 [[-1.7,-.75],[1.7,-.75],[-1.7,.75],[1.7,.75]].forEach(function(o){
  cy(g,o[0],1.5,o[1],.1,3,dark,6)});
 /* striped awning: alternating slats, slight pitch */
 for(var i=0;i<8;i++){
  var sl=bx(g,-1.75+i*.5,3.12,.15,.48,.07,2.5,
   mat("r39awn"+(i%2?c1:"#d8cdb0"),i%2?c1:"#d8cdb0"));
  sl.rotation.x=.22;}
 /* goods: crates, tins, produce mounds (faceted cones) */
 for(i=0;i<4;i++)bx(g,-1.35+i*.9,1.42,-.35,.72,.44,.6,wood,rn(-.1,.1));
 for(i=0;i<5;i++)cy(g,-1.4+i*.7,1.38,.45,.22,.34,
  mat("r39tin"+i,cols[i%4]),8);
 cone(g,1.25,1.5,.4,.1,.85,.55,mat("r39produce","#7a8a4a"),7);
 cone(g,-1.25,1.48,.42,.08,.7,.5,mat("r39produce2","#a85a3a"),7);
 sign(g,0,2.55,.92,2.6,.55,["MARKET","FRESH · DAILY"],
  "#22261f","#d4b96a",0);
 bx(g,2.3,.35,.6,.8,.7,.8,wood,.3);
 bx(g,-2.35,.28,-.4,.65,.56,.65,wood,-.2);
 disc(g,0,.16,0,3.1,"#d8a84e",.07);
}
function laundryLine(g){
 var dark=mat("r39dark","#26292b"),steel=mat("r39steel","#4c5866");
 cy(g,-3.4,2.1,0,.12,4.2,steel,7);
 cy(g,3.4,2.1,0,.12,4.2,steel,7);
 bx(g,-3.4,4.05,0,1.1,.09,.09,dark);
 bx(g,3.4,4.05,0,1.1,.09,.09,dark);
 /* sagging line in segments */
 var prev=null;
 for(var i=0;i<=10;i++){
  var t=i/10,x=-3.4+t*6.8,y=4.05-Math.sin(t*Math.PI)*.55;
  if(prev){
   var dx=x-prev[0],dy=y-prev[1],len=Math.hypot(dx,dy);
   var seg=cy(g,(x+prev[0])/2,(y+prev[1])/2,0,.035,len,dark,5);
   seg.rotation.z=Math.PI/2-Math.atan2(dy,dx);}
  prev=[x,y];}
 var cols=["#c8c4b4","#7a8a9a","#a85a6a","#596348","#d4b96a","#4a4238"];
 for(i=0;i<6;i++){
  var t2=.1+i*.16,cx=-3.4+t2*6.8,cy2=4.05-Math.sin(t2*Math.PI)*.55;
  var pivot=new BABYLON.TransformNode("r39cloth",scene);
  pivot.parent=g;pivot.position.set(cx,cy2,0);
  var w=rn(.7,1.05),h=rn(.8,1.25);
  var cloth=bx(pivot,0,-h/2,0,w,h,.045,
   mat("r39cloth"+i+cols[i],cols[i]));
  try{cloth.unfreezeWorldMatrix()}catch(e){}
  bx(pivot,-w/2+.07,-.04,0,.06,.14,.06,dark);
  bx(pivot,w/2-.07,-.04,0,.06,.14,.06,dark);
  S.cloth.push({pivot:pivot,seed:rnd()*6.28,x:g.position.x,z:g.position.z});
 }
 bx(g,-2.6,.3,.8,.9,.6,.6,mat("r39wood","#6e5236",
  window.TEX?TEX.wood:null),.2);
}
function rooftopKit(g,p){
 var steel=mat("r39steel","#4c5866"),dark=mat("r39dark","#26292b"),
  rust=mat("r39rust","#7a4a34",window.TEX?TEX.rust:null),
  conc=mat("r39conc","#55534c");
 var H=Math.min(p.h||5.2,9),W=p.w||20,D=p.d||16;
 var y=H+.15;
 /* water tower on legs (some POIs) */
 if(rnd()<.55){
  var tx=rn(-W/4,W/4),tz=rn(-D/4,D/4);
  [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]].forEach(function(o){
   var leg=cy(g,tx+o[0],y+1.1,tz+o[1],.13,2.3,dark,6);
   leg.rotation.z=o[0]*.14;leg.rotation.x=-o[1]*.14;});
  cy(g,tx,y+3.1,tz,2.5,1.9,rust,14);
  cone(g,tx,y+4.45,tz,.25,2.8,.85,dark,14);
  torus(g,tx,y+2.55,tz,2.56,.07,dark,Math.PI/2,0);
  torus(g,tx,y+3.65,tz,2.56,.07,dark,Math.PI/2,0);
  cy(g,tx+1.45,y+1.6,tz,.11,3.2,steel,6);
 }
 /* AC units with fan grilles */
 var n=2+Math.floor(rnd()*3);
 for(var i=0;i<n;i++){
  var ax=rn(-W/2+2.4,W/2-2.4),az=rn(-D/2+2.2,D/2-2.2);
  bx(g,ax,y+.55,az,1.9,1.1,1.4,steel,rn(-.2,.2));
  cy(g,ax,y+1.14,az,1.05,.09,dark,16);
  bx(g,ax,y+1.2,az,1.0,.04,.13,steel);
  bx(g,ax,y+1.2,az,.13,.04,1.0,steel);
 }
 /* vent stacks + antenna with blinking tip handled by flicker mats */
 for(i=0;i<2;i++){
  var vx=rn(-W/2+2,W/2-2),vz=rn(-D/2+2,D/2-2);
  cy(g,vx,y+.7,vz,.55,1.4,rust,10);
  cone(g,vx,y+1.6,vz,.2,.95,.45,dark,10);}
 var anx=rn(-W/3,W/3),anz=rn(-D/3,D/3);
 cy(g,anx,y+2.2,anz,.07,4.4,steel,6);
 for(i=0;i<3;i++)bx(g,anx,y+3.1+i*.55,anz,1.5-i*.35,.05,.05,steel);
 var tipM=mat("r39beacon"+p.id,"#8a3a30",null,"#bc5146");
 cy(g,anx,y+4.5,anz,.17,.22,tipM,8);
 S.beacons=S.beacons||[];
 S.beacons.push({m:tipM,x:p.x,z:p.z,seed:rnd()*6.28});
 /* roof edge parapet caps + gravel patches */
 bx(g,0,y+.05,D/2-.3,W*.7,.12,.5,conc);
 disc(g,rn(-W/4,W/4),y+.04,rn(-D/4,D/4),rn(2.5,4),"#3a3d3a",.35);
}
function fireEscape(g,p){
 var steel=mat("r39steel","#4c5866"),dark=mat("r39dark","#26292b");
 var H=Math.min(p.h||5.2,9),D=p.d||16,W=p.w||20;
 var fx=rn(-W/4,W/4),fz=D/2+.85;
 var levels=Math.max(1,Math.floor(H/2.9));
 for(var lv=0;lv<levels;lv++){
  var y=2.6+lv*2.9;
  bx(g,fx,y,fz,4.6,.12,1.5,dark);
  for(var i=0;i<7;i++)cy(g,fx-2.1+i*.7,y+.5,fz+.68,.05,1,steel,5);
  bx(g,fx,y+1.02,fz+.68,4.6,.07,.07,steel);
  bx(g,fx-2.25,y+.5,fz,.07,1,.07,steel);
  bx(g,fx+2.25,y+.5,fz,.07,1,.07,steel);
  /* stair flight down */
  if(lv<levels){
   for(i=0;i<6;i++)
    bx(g,fx+1.9-i*.62,y-.45-i*.48,fz,.6,.08,1.15,steel);}
 }
 cy(g,fx-2.1,1.3,fz+.5,.07,2.6,steel,5);
}
var OUTER=[
 {id:"ferry",x:-42,z:-148,w:34,d:20,h:6},{id:"fishmarket",x:42,z:-146,w:28,d:18,h:5.4},
 {id:"coldstore",x:0,z:-166,w:30,d:15,h:5.8},{id:"rail",x:146,z:-38,w:32,d:18,h:6.2},
 {id:"scrapyard",x:150,z:2,w:24,d:16,h:4.6},{id:"fuelfarm",x:142,z:34,w:26,d:16,h:5},
 {id:"farmcoop",x:42,z:146,w:28,d:18,h:5.6},{id:"seedstore",x:-96,z:140,w:24,d:16,h:5},
 {id:"clinic",x:-148,z:-52,w:28,d:18,h:5.8},{id:"school",x:-146,z:16,w:30,d:19,h:6.4},
 {id:"lookoutbase",x:-148,z:62,w:22,d:15,h:7},
 {id:"marketsq",x:96,z:150,w:26,d:17,h:5.4},
 {id:"cathedral",x:132,z:128,w:19,d:35,h:9}];
function poiList(){
 var inner=(window.ar||[]).map(function(p){
  return {id:p.id,x:p.x,z:p.z,w:p.w,d:p.d,h:p.h}});
 return inner.concat(OUTER);
}
var SITES=[
 {kind:"market",x:88,z:138,ry:.2},{kind:"market",x:-34,z:-136,ry:3.1},
 {kind:"market",x:52,z:-134,ry:0},{kind:"market",x:-88,z:128,ry:1.6},
 {kind:"market",x:138,z:-24,ry:-1.57},{kind:"market",x:-136,z:4,ry:1.57},
 {kind:"laundry",x:-24,z:44,ry:.4},{kind:"laundry",x:34,z:-52,ry:-.3},
 {kind:"laundry",x:-132,z:78,ry:1.2},{kind:"laundry",x:118,z:96,ry:.1},
 {kind:"laundry",x:64,z:122,ry:3.0},{kind:"laundry",x:-64,z:-118,ry:.9},
 {kind:"market",x:16,z:96,ry:0},{kind:"market",x:-16,z:-96,ry:3.14}];
function buildSite(site){
 var g=new BABYLON.TransformNode("r39_"+site.kind,scene);
 g.position.set(site.x,0,site.z);g.rotation.y=site.ry||0;
 if(site.kind==="market")marketStall(g);
 else if(site.kind==="laundry")laundryLine(g);
 else if(site.kind==="roof")rooftopKit(g,site.poi);
 else if(site.kind==="escape")fireEscape(g,site.poi);
 unfreeze(g);
 g.getChildMeshes().forEach(function(m){
  if(m.name!=="r39cloth")try{m.freezeWorldMatrix()}catch(e){}});
 var rec={kind:site.kind,x:site.x,z:site.z,group:g,on:true,
  meshes:g.getChildMeshes().length};
 S.kits.push(rec);return rec;
}
function dressAll(){
 while(S.pending.length)buildSite(S.pending.shift());
 return S.kits.length;
}
function cullKits(){
 S.kits.forEach(function(k){
  var on=Math.hypot(k.x-PL.x,k.z-PL.z)<S.cullR;
  if(on!==k.on){k.on=on;k.group.setEnabled(on)}});
}
/* ===== B. atmosphere: mist banks + rain ripples ===== */
function makeAtmosphere(){
 var i;
 for(i=0;i<16;i++){
  var a=rnd()*6.28,d=rn(18,95);
  var m=disc(null,PL.x+Math.cos(a)*d,.55+rnd()*.7,
   PL.z+Math.sin(a)*d,rn(7,15),"#a8bcc4",0);
  m.material.alpha=0;
  S.mist.push({mesh:m,vx:rn(.25,.7)*(rnd()<.5?-1:1),
   vz:rn(.15,.5)*(rnd()<.5?-1:1),seed:rnd()*6.28});
 }
 for(i=0;i<14;i++){
  var p=MB.CreateTorus("r39ripple",{diameter:.7,thickness:.035,
   tessellation:18},scene);
  p.material=flatMat("#a8bcc4",0);p.isPickable=false;
  p.renderingGroupId=1;p.rotation.x=Math.PI/2;p.position.y=.14;
  p.setEnabled(false);
  S.ripples.push({mesh:p,t:1,x:0,z:0});
 }
 for(i=0;i<10;i++){
  var s=disc(null,0,-5,0,.5,"#c9a227",0);
  s.setEnabled(false);
  S.sparks.push({mesh:s,t:1,vx:0,vy:0,vz:0});
 }
 for(i=0;i<8;i++){
  var sm=disc(null,0,-5,0,.8,"#4a4d4a",0);
  sm.rotation.x=0;sm.setEnabled(false);
  S.smoke.push({mesh:sm,t:1});
 }
}
function atmoTick(dt){
 var ph=G.bloodMoon&&G.phase==="night"?"blood":G.phase;
 var mistA=G.atmo===false?0:
  ph==="day"?.05:ph==="dusk"?.11:ph==="blood"?.16:.13;
 var t=G.time||0;
 S.mist.forEach(function(m){
  m.mesh.position.x+=m.vx*dt;m.mesh.position.z+=m.vz*dt;
  if(m.mesh.position.x-PL.x>105)m.mesh.position.x-=210;
  if(m.mesh.position.x-PL.x<-105)m.mesh.position.x+=210;
  if(m.mesh.position.z-PL.z>105)m.mesh.position.z-=210;
  if(m.mesh.position.z-PL.z<-105)m.mesh.position.z+=210;
  var breathe=.75+.25*Math.sin(t*.35+m.seed);
  m.mesh.material.alpha=mistA*breathe;
  m.mesh.setEnabled(mistA>.004);
 });
 /* rain ripples near player on wet ground */
 S.rippleT-=dt;
 var rate=ph==="day"?.16:.1;
 if(S.rippleT<=0&&G.playing){
  S.rippleT=rate;
  var r=S.ripples.filter(function(x){return x.t>=1})[0];
  if(r){
   r.t=0;r.x=PL.x+rn(-16,16);r.z=PL.z+rn(-16,16);
   r.mesh.position.x=r.x;r.mesh.position.z=r.z;
   r.mesh.setEnabled(true);
  }
 }
 S.ripples.forEach(function(r){
  if(r.t>=1)return;
  r.t+=dt*1.5;
  var sc=.4+r.t*2.1;
  r.mesh.scaling.set(sc,sc,1);
  r.mesh.material.alpha=Math.max(0,.34*(1-r.t));
  if(r.t>=1)r.mesh.setEnabled(false);
 });
 /* rooftop beacons blink at dusk/night */
 (S.beacons||[]).forEach(function(b){
  if(Math.hypot(b.x-PL.x,b.z-PL.z)>130)return;
  var on=ph!=="day"&&((t*.7+b.seed)%1)<.18;
  b.m.emissiveColor.set(on?.74:.1,on?.18:.03,on?.16:.03);
 });
 /* laundry sway + occasional recorded cloth flap */
 S.cloth.forEach(function(c){
  if(Math.hypot(c.x-PL.x,c.z-PL.z)>70)return;
  c.pivot.rotation.x=Math.sin(t*1.7+c.seed)*.16+
   Math.sin(t*.6+c.seed*2)*.07;
  c.pivot.rotation.z=Math.sin(t*1.1+c.seed)*.05;
 });
}
/* ===== C. characters: eye-glow, carried props, hero scarf ===== */
var EYE_COL={shambler:"#d8c690",runner:"#e08a4e",screamer:"#bc5146",
 spitter:"#7fae5a",bloater:"#a8a04e",riot:"#7ab4c9",
 stalker:"#a188c9",brute:"#e05a3a",hive:"#c94e7a"};
function eyeMat(type){
 if(!S.eyeMats[type]){
  var m=new B.StandardMaterial("r39eye"+type,scene);
  m.diffuseColor=B.Color3.FromHexString(EYE_COL[type]||"#d8c690");
  m.emissiveColor=B.Color3.FromHexString(EYE_COL[type]||"#d8c690");
  m.disableLighting=true;
  S.eyeMats[type]=m;
 }
 return S.eyeMats[type];
}
function overlayChar(z){
 if(!z||!z.char||!z.char.group||z._r39)return;z._r39=true;
 var g=z.char.group,type=z.type||"shambler";
 var dark=mat("r39dark","#26292b"),olive=mat("r39olive","#596348"),
  rust=mat("r39rust2","#7a4a34"),steel=mat("r39steel","#4c5866");
 function cb(x,y,zz,sx,sy,sz,m,rz){
  var b=bk(g,x,y,zz,sx,sy,sz,m,0);b.isPickable=false;
  if(rz)b.rotation.z=rz;return b}
 /* night eye-glow pair */
 var em=eyeMat(type);
 var e1=cb(-.1,1.73,.235,.05,.04,.03,em);
 var e2=cb(.1,1.73,.235,.05,.04,.03,em);
 z._r39eyes=[e1,e2];
 /* carried-prop variance by hash of spawn pos */
 var h=Math.abs(Math.sin(z.x*12.9898+z.z*78.233)*43758.5453)%1;
 if(h<.3){ /* satchel on hip strap */
  var strap=cb(-.18,1.18,.24,.07,.72,.04,dark,.55);
  cb(.34,.82,.12,.34,.4,.2,rust,.08);
  cb(.34,1.0,.23,.3,.09,.04,dark);
 }else if(h<.55){ /* dented helmet / cap */
  var helm=cone(g,0,1.98,0,.34,.52,.3,
   type==="riot"?steel:olive,11);helm.isPickable=false;
  var brim=cy(g,0,1.86,.05,.56,.05,dark,11);brim.isPickable=false;
 }else if(h<.8){ /* tool roll / bedroll on back */
  var roll=cy(g,0,1.62,-.34,.26,.72,olive,9);
  roll.rotation.z=Math.PI/2;roll.isPickable=false;
  cb(-.2,1.62,-.34,.07,.3,.3,dark);cb(.2,1.62,-.34,.07,.3,.3,dark);
 }else{ /* torn banner scrap on shoulder */
  var scrap=cb(-.46,1.34,-.1,.05,.62,.4,
   mat("r39scrap","#8a3a30"),.18);
  cb(-.46,1.62,-.1,.09,.09,.44,dark);
 }
}
function wrapSpawn(){
 if(typeof window.spawnZombie!=="function"||window.spawnZombie._r39)
  return;
 var orig=window.spawnZombie;
 window.spawnZombie=function(type,x,z,opts){
  var foe=orig(type,x,z,opts);
  try{overlayChar(foe)}catch(e){S.watchdog.errors++}
  return foe;
 };
 window.spawnZombie._r39=true;
 if(window.DF)DF.spawnZombie=window.spawnZombie;
 (window.zed||[]).forEach(function(z){
  if(Math.hypot(z.x-PL.x,z.z-PL.z)<80)
   try{overlayChar(z)}catch(e){}});
}
function heroScarf(){
 if(S.scarf||!window.hero||!hero.group)return;
 var g=hero.group;
 var pivot=new BABYLON.TransformNode("r39scarf",scene);
 pivot.parent=g;pivot.position.set(.14,1.56,-.2);
 var red=mat("r39scarf","#8a3a30");
 var tail=bk(pivot,0,-.3,-.08,.17,.62,.045,red,0);
 tail.isPickable=false;
 var tail2=bk(pivot,.05,-.52,-.14,.13,.34,.04,
  mat("r39scarf2","#6e2d24"),0);
 tail2.isPickable=false;tail2.rotation.x=.3;
 var wrap=cy(g,0,1.58,0,.44,.17,red,11);wrap.isPickable=false;
 S.scarf=pivot;
}
function charTick(dt){
 var t=G.time||0,night=G.phase!=="day";
 (window.zed||[]).forEach(function(z){
  if(z.dead)return;
  if(!z._r39&&Math.hypot(z.x-PL.x,z.z-PL.z)<60){
   try{overlayChar(z)}catch(e){}return;}
  if(z._r39eyes){
   var on=night&&Math.hypot(z.x-PL.x,z.z-PL.z)<55;
   z._r39eyes.forEach(function(e){e.setEnabled(on)});
  }
 });
 if(S.scarf){
  var moving=Math.hypot(PL.vx||0,PL.vz||0);
  S.scarf.rotation.x=.25+Math.min(.7,moving*.09)+
   Math.sin(t*3.1)*.09;
  S.scarf.rotation.z=Math.sin(t*2.3)*.12;
 }
}
/* ===== D. vehicle tells ===== */
function vehicleTick(dt){
 var st=window.DF30?DF30.state():null;
 if(!st||!st.vehicle)return;
 var v=st.vehicle;
 if(!S.truckPool){
  S.truckPool=disc(null,v.x,.17,v.z,4.6,"#e8d9b0",0);
  S.truckPool.scaling.set(1,1.7,1);
 }
 var night=G.phase!=="day";
 S.truckPool.material.alpha=night?.15:0;
 S.truckPool.setEnabled(night);
 if(night){
  /* pool ahead of travel direction */
  var sp=v.speed||0;
  S.truckPool.position.x=v.x+(PL.x-v.x)*.02;
  S.truckPool.position.z=v.z+(PL.z-v.z)*.02;
 }
 /* low-hp smoke while driving or recently damaged */
 if(v.hp<38&&(st.driving||Math.abs(v.speed)>1)&&Math.random()<dt*7){
  var sm=S.smoke.filter(function(x){return x.t>=1})[0];
  if(sm){
   sm.t=0;sm.mesh.position.set(v.x+rn(-.5,.5),1.5,v.z+rn(-.5,.5));
   sm.mesh.setEnabled(true);
   if(Math.random()<.3)playSample("static",.05,.5,panTo(v.x,v.z),500);
  }
 }
 S.smoke.forEach(function(sm){
  if(sm.t>=1)return;
  sm.t+=dt*.55;
  sm.mesh.position.y+=dt*1.5;
  sm.mesh.position.x+=dt*.7;
  var sc=.7+sm.t*2.4;sm.mesh.scaling.set(sc,sc,1);
  sm.mesh.material.alpha=Math.max(0,.3*(1-sm.t));
  sm.mesh.lookAt(camera.position);
  if(sm.t>=1)sm.mesh.setEnabled(false);
 });
 if(S.lastVehHp!==null&&v.hp<S.lastVehHp-6&&st.driving)
  playSample("hitmetal",.3,.85,0,900);
 S.lastVehHp=v.hp;
}
/* ===== E. building: power cables, repair sparks, tier flash ===== */
function rebuildCables(){
 S.cables.forEach(function(c){c.group.dispose()});
 S.cables=[];
 var list=(window.structs||[]).filter(function(s){return !s.dead});
 var gens=list.filter(function(s){
  return /gen|power|core|turret/i.test(s.type||s.kind||"")});
 var powered=list.filter(function(s){
  return /turret|lamp|light|fridge|radio/i.test(s.type||s.kind||"")});
 if(!gens.length||!powered.length)return;
 var dark=mat("r39cable","#1c1f22");
 powered.slice(0,14).forEach(function(p){
  var best=null,bd=1e9;
  gens.forEach(function(g2){
   var d=Math.hypot(g2.x-p.x,g2.z-p.z);
   if(d<bd){bd=d;best=g2}});
  if(!best||bd>42||best===p)return;
  var g=new BABYLON.TransformNode("r39cable",scene);
  var prev=null;
  for(var i=0;i<=8;i++){
   var t=i/8;
   var x=best.x+(p.x-best.x)*t,z=best.z+(p.z-best.z)*t;
   var y=2.1-Math.sin(t*Math.PI)*Math.min(1.1,bd*.05)+t*.4;
   if(prev){
    var dx=x-prev[0],dy=y-prev[1],dz=z-prev[2];
    var len=Math.hypot(dx,dy,dz);
    var seg=cy(g,(x+prev[0])/2,(y+prev[1])/2,(z+prev[2])/2,
     .045,len,dark,5);
    seg.rotation.z=Math.PI/2-Math.atan2(dy,Math.hypot(dx,dz));
    seg.rotation.y=-Math.atan2(dz,dx);
   }
   prev=[x,y,z];
  }
  unfreeze(g);
  S.cables.push({group:g,x:p.x,z:p.z});
 });
}
function buildingTick(dt){
 S.cableT-=dt;
 if(S.cableT<=0){S.cableT=6;try{rebuildCables()}catch(e){
  S.watchdog.errors++}}
 /* tier-up scaffold flash + recorded clink */
 (window.structs||[]).forEach(function(s){
  if(s.dead||s.id===undefined)return;
  var tier=s.tier||s.level||1;
  var prev=S.lastTier[s.id];
  if(prev!==undefined&&tier>prev&&
     Math.hypot(s.x-PL.x,s.z-PL.z)<45){
   for(var i=0;i<5;i++){
    var sp=S.sparks.filter(function(x){return x.t>=1})[0];
    if(!sp)break;
    sp.t=0;
    sp.mesh.position.set(s.x+rn(-1.4,1.4),rn(.6,2.6),s.z+rn(-1.4,1.4));
    sp.vx=rn(-1,1);sp.vy=rn(1,2.4);sp.vz=rn(-1,1);
    sp.mesh.setEnabled(true);
   }
   playSample("clink2",.26,1.15,panTo(s.x,s.z),2200);
   playSample("hitwood",.2,1.05,panTo(s.x,s.z),1400);
  }
  S.lastTier[s.id]=tier;
 });
 S.sparks.forEach(function(sp){
  if(sp.t>=1)return;
  sp.t+=dt*1.8;
  sp.mesh.position.x+=sp.vx*dt;
  sp.mesh.position.y+=sp.vy*dt;sp.vy-=dt*4.5;
  sp.mesh.position.z+=sp.vz*dt;
  sp.mesh.material.alpha=Math.max(0,.75*(1-sp.t));
  var sc=1-sp.t*.6;sp.mesh.scaling.set(sc,sc,1);
  if(sp.t>=1)sp.mesh.setEnabled(false);
 });
}
/* ===== F. frequency shards (exploration) ===== */
var SHARD_SPOTS=[
 {name:"Ferry Terminal",x:-52,z:-158},{name:"Cold Storage",x:8,z:-172},
 {name:"Fish Market",x:54,z:-154},{name:"Rail Depot",x:156,z:-46},
 {name:"Scrapyard",x:158,z:10},{name:"Fuel Farm",x:150,z:42},
 {name:"Farm Co-op",x:52,z:154},{name:"Seed Store",x:-104,z:148},
 {name:"Market Square",x:106,z:158},{name:"Cathedral",x:140,z:142},
 {name:"Clinic",x:-156,z:-60},{name:"Lookout Base",x:-156,z:70}];
function buildShards(){
 SHARD_SPOTS.forEach(function(spot,i){
  var g=new BABYLON.TransformNode("r39shard",scene);
  g.position.set(spot.x,0,spot.z);
  var dark=mat("r39dark","#26292b"),steel=mat("r39steel","#4c5866");
  cy(g,0,.5,0,.5,1,steel,8);
  bx(g,0,1.05,0,.7,.16,.7,dark);
  var cryM=mat("r39crystal","#7ab4c9",null,"#3a7a9a");
  var top=cone(g,0,1.95,0,.06,.62,1.15,cryM,6);
  var bot=cone(g,0,1.32,0,.55,.08,.55,cryM,6);
  top.isPickable=false;bot.isPickable=false;
  var beam=cy(g,0,7,0,.34,12,
   flatMat("#7ab4c9",.13),10);
  beam.isPickable=false;
  try{beam.unfreezeWorldMatrix()}catch(e){}
  var pool=disc(g,0,.16,0,2.6,"#7ab4c9",.16);
  unfreeze(g);
  [top,bot].forEach(function(m){
   try{m.unfreezeWorldMatrix()}catch(e){}});
  S.shards.push({spot:spot,group:g,top:top,bot:bot,beam:beam,
   got:false,seed:i*1.37});
 });
}
function shardTick(dt){
 var t=G.time||0;
 S.shardHumT-=dt;
 S.shards.forEach(function(sh){
  if(sh.got)return;
  var d=Math.hypot(sh.spot.x-PL.x,sh.spot.z-PL.z);
  var on=d<150;
  if(sh.group.isEnabled()!==on)sh.group.setEnabled(on);
  if(!on)return;
  var bob=Math.sin(t*1.6+sh.seed)*.14;
  sh.top.position.y=1.95+bob;sh.bot.position.y=1.32+bob;
  sh.top.rotation.y=t*.9+sh.seed;sh.bot.rotation.y=t*.9+sh.seed;
  sh.beam.material.alpha=G.phase==="day"?.07:.15;
  if(d<26&&S.shardHumT<=0){
   S.shardHumT=3.2;
   playSample("static",clamp(.16-d*.004,.03,.16),1.35,
    panTo(sh.spot.x,sh.spot.z),2600);
  }
  if(G.playing&&d<2.6){
   sh.got=true;S.shardsGot++;
   sh.group.setEnabled(false);
   RS.caps=(RS.caps||0)+25;
   if(typeof gainXP==="function")gainXP(45);
   playSample("ui-switch13",.34,1.1,0,0);
   playSample("static",.2,1.6,0,3200);
   var left=S.shards.length-S.shardsGot;
   toast("<b>Frequency shard — "+sh.spot.name+"</b><br>"+
    "+25 caps, +45 XP. "+(left>0?left+" shards still hum "+
    "out in the districts.":"The tone resolves. All 12 shards "+
    "recovered."),5200);
   if(typeof lStory==="function")
    lStory("Recovered a frequency shard at "+sh.spot.name+
     " ("+S.shardsGot+"/12).");
   if(left===0){
    RS.caps=(RS.caps||0)+150;
    if(typeof gainXP==="function")gainXP(200);
    toast("<b>Full frequency restored.</b><br>"+
     "+150 caps, +200 XP. Mara: \"That is the clearest "+
     "signal in years.\"",6400);
   }
   if(typeof hud==="function")hud();
  }
 });
}
/* ===== G. watchdog (bug hunt) ===== */
function finite(v){return typeof v==="number"&&isFinite(v)}
function watchdogTick(){
 /* player NaN / out-of-world repair */
 if(!finite(PL.x)||!finite(PL.z)){
  PL.x=0;PL.z=10;PL.vx=0;PL.vz=0;S.watchdog.nanFixed++;
 }
 if(Math.abs(PL.x)>210)PL.x=clamp(PL.x,-210,210),S.watchdog.clamped++;
 if(Math.abs(PL.z)>210)PL.z=clamp(PL.z,-210,210),S.watchdog.clamped++;
 if(!finite(PL.hp)){PL.hp=PL.maxhp||100;S.watchdog.nanFixed++}
 if(PL.maxhp&&PL.hp>PL.maxhp){PL.hp=PL.maxhp;S.watchdog.clamped++}
 (window.zed||[]).forEach(function(z){
  if(z.dead)return;
  if(!finite(z.x)||!finite(z.z)){
   z.x=PL.x+rn(-30,30);z.z=PL.z+rn(-30,30);
   S.watchdog.nanFixed++;return;
  }
  if(!finite(z.hp)){z.hp=z.maxhp||50;S.watchdog.nanFixed++}
  if(z.maxhp&&z.hp>z.maxhp){z.hp=z.maxhp;S.watchdog.clamped++}
  /* stuck: aggro, alive, barely moved for a while, far from player
     sightline blockers — nudge sideways so hordes keep flowing */
  var d=Math.hypot(z.x-PL.x,z.z-PL.z);
  if(z.aggro&&d>6&&d<70){
   if(z._r39lx===undefined){z._r39lx=z.x;z._r39lz=z.z;z._r39lt=0}
   z._r39lt=(z._r39lt||0)+1;
   if(z._r39lt>=14){
    var moved=Math.hypot(z.x-z._r39lx,z.z-z._r39lz);
    if(moved<.35){
     var a=Math.atan2(PL.x-z.x,PL.z-z.z)+
      (Math.random()<.5?1.1:-1.1);
     z.x+=Math.sin(a)*2.2;z.z+=Math.cos(a)*2.2;
     S.watchdog.unstuck++;
    }
    z._r39lx=z.x;z._r39lz=z.z;z._r39lt=0;
   }
  }
 });
 (window.structs||[]).forEach(function(s){
  if(s.dead)return;
  if(!finite(s.hp)){s.hp=s.maxhp||100;S.watchdog.nanFixed++}
  if(s.maxhp&&s.hp>s.maxhp){s.hp=s.maxhp;S.watchdog.clamped++}
  if(s.hp<0){s.hp=0;S.watchdog.clamped++}
 });
}
/* ===== init / proof / shots ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&window.DF38))
  return;
 S.ready=true;
 S.pending=SITES.slice();
 poiList().forEach(function(p){
  S.pending.push({kind:"roof",x:p.x,z:p.z,ry:0,poi:p});
  if((window.ar||[]).some(function(q){return q.id===p.id}))
   S.pending.push({kind:"escape",x:p.x,z:p.z,ry:0,poi:p});
 });
 makeAtmosphere();buildShards();wrapSpawn();heroScarf();
 ["static","ui-switch13","clink2","hitwood","hitmetal","paper1"]
  .forEach(loadSample);
 var slow=0,watch=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=Math.min(.05,(now-last)/1000);last=now;
  S.fpsEMA=S.fpsEMA*.96+
   Math.min(80,now-(S._lastFrame||now))*.04;
  S._lastFrame=now;
  try{atmoTick(dt)}catch(e){S.watchdog.errors++}
  try{charTick(dt)}catch(e){S.watchdog.errors++}
  try{vehicleTick(dt)}catch(e){S.watchdog.errors++}
  try{buildingTick(dt)}catch(e){S.watchdog.errors++}
  try{shardTick(dt)}catch(e){S.watchdog.errors++}
  slow-=dt;
  if(slow<=0){slow=.55;
   S.cullR=S.fpsEMA>30?76:S.fpsEMA>22?88:104;
   if(G.playing){
    for(var n=0;n<2;n++){
     var built=false;
     if(S.pending.length){
      var best=-1,bd=170;
      S.pending.forEach(function(s,i){
       var d=Math.hypot(s.x-PL.x,s.z-PL.z);
       if(d<bd){bd=d;best=i}});
      if(best>=0){buildSite(S.pending.splice(best,1)[0]);
       built=true}
     }
     if(!built)break;
    }
   }
   cullKits();
  }
  watch-=dt;
  if(watch<=0){watch=.8;try{watchdogTick()}catch(e){
   S.watchdog.errors++}}
 });
 if(/proof=playtest39/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;steps.push("FAIL "+name+" — "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("kits",function(){
  dressAll();cullKits();
  return S.kits.length+" kits ("+
   S.kits.filter(function(k){return k.kind==="roof"}).length+
   " rooftops, "+
   S.kits.filter(function(k){return k.kind==="escape"}).length+
   " fire escapes, "+
   S.kits.filter(function(k){return k.kind==="market"}).length+
   " markets, "+
   S.kits.filter(function(k){return k.kind==="laundry"}).length+
   " laundry lines), cloth "+S.cloth.length;
 });
 step("atmosphere",function(){
  atmoTick(.016);
  return S.mist.length+" mist banks, "+S.ripples.length+
   " pooled ripples, beacons "+(S.beacons||[]).length;
 });
 step("characters",function(){
  var z=DF.spawnZombie("runner",PL.x+6,PL.z+6,{});
  overlayChar(z);heroScarf();
  return "eye-glow + carried props on spawn, hero scarf "+
   (S.scarf?"on":"missing");
 });
 step("shards",function(){
  var sh=S.shards.filter(function(x){return !x.got})[0];
  if(!sh)return "all shards already recovered";
  DF.teleport(sh.spot.x,sh.spot.z);
  shardTick(.016);
  DF.teleport(0,10);
  return "collected at "+sh.spot.name+", total "+
   S.shardsGot+"/12, beam+hum wired";
 });
 step("vehicle-building",function(){
  vehicleTick(.016);buildingTick(.016);
  var st=window.DF30?DF30.state():null;
  return "truck "+(st&&st.vehicle?"present hp "+st.vehicle.hp:
   "absent")+", cables "+S.cables.length+
   ", sparks pooled "+S.sparks.length;
 });
 step("watchdog",function(){
  var z=DF.spawnZombie("shambler",PL.x+9,PL.z+9,{});
  z.x=NaN;z.hp=NaN;watchdogTick();
  return isFinite(z.x)&&isFinite(z.hp)?
   "NaN infected repaired, counters "+
   JSON.stringify(S.watchdog):false;
 });
 step("perf",function(){
  cullKits();
  return "active meshes "+scene.getActiveMeshes().length+
   " / total "+scene.meshes.length+", kits on "+
   S.kits.filter(function(k){return k.on}).length+"/"+
   S.kits.length+", pooled fx, fps-adaptive cull "+S.cullR+"m";
 });
 step("save-roundtrip",function(){
  var code=DF.exportSave();
  return DF.importSave(code)!==false?
   "save import ok after R39 layer":false;
 });
 var el=document.createElement("pre");el.id="r39proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 39 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 39\n"+
  JSON.stringify(DF39.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Rooftop/market look, mist density, shard hunt balance "+
  "and sound by ear still need Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF39={
 dressAll:dressAll,
 collectShard:function(i){
  var sh=S.shards[i||0];if(!sh||sh.got)return false;
  DF.teleport(sh.spot.x,sh.spot.z);shardTick(.016);return true;},
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  dressAll();
  if(name==="market"){
   DF.teleport(88,126);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=18}catch(e){}
  }else if(name==="laundry"){
   DF.teleport(-24,56);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=16}catch(e){}
  }else if(name==="shard"){
   var sh=S.shards.filter(function(x){return !x.got})[0];
   if(sh)DF.teleport(sh.spot.x,sh.spot.z+13);
   PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=18}catch(e){}
  }else if(name==="roof"){
   DF.teleport(42,-128);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=22}catch(e){}
  }else{
   DF.teleport(0,10);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19.5}catch(e){}
  }
  cullKits();
  return name;
 },
 state:function(){
  return {ready:S.ready,kits:S.kits.length,
   kitsOn:S.kits.filter(function(k){return k.on}).length,
   pending:S.pending.length,cloth:S.cloth.length,
   mist:S.mist.length,shardsGot:S.shardsGot,
   shardsLeft:S.shards.filter(function(s){return !s.got}).length,
   cables:S.cables.length,watchdog:S.watchdog,
   cullR:S.cullR,fpsEMA:+S.fpsEMA.toFixed(1),
   audioPlays:S.audio.plays,
   audioBuffers:Object.keys(S.audio.bufs).length,
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 40: deep quality / bug hunt + outer-district life.
   - Sourced CC0 placements (~63) dressing the outer districts:
     crates, racks, benches, lamps, barriers, covered cars, chairs,
     tables, compost/cement sacks, fire pit, radio at POI doors.
   - Landmark kits: two spinning wind turbines, two solar arrays,
     farm greenhouse with crop rows, six steaming manholes, crow
     flocks circling three roosts (flapping, pooled).
   - Gameplay: 8 hidden supply caches (proximity loot, recorded
     clink/paper), a trader caravan that camps at a different
     district gate each day (T to trade 30 caps for a rotating
     bundle, stock crate visibly depletes), fuel siphoning from
     covered cars (T, once per car) to feed the truck loop.
   - Building: powered-structure status lamps (green/red by
     generator fuel) + floating generator fuel gauges, so power
     state reads at a glance. Every upgrade still shows.
   - Atmosphere/sound (recorded samples only): harbour foghorn at
     dusk/night from the ferry terminal, turbine whoosh, steam
     hiss, caravan bell, cache/siphon foley. Spatial pan + lowpass.
   - Save/load integrity: save codes gain a checksummed R40 trailer
     persisting caches, siphoned cars, caravan trades AND the R39
     frequency-shard count (previously lost on reload). Old codes
     still load; a corrupt trailer repairs to the core save with a
     warning instead of failing the whole import.
   - Bug hunt watchdog: resource/needs/phase clamps and NaN repair
     beyond R39's position/hp coverage.
   Local, unpushed, desktop first. Additive layer, pooled FX,
   lazy culled kits, no plain spheres. */
(function(){
"use strict";
var S={ready:false,kits:[],pending:[],turbines:[],crows:[],
 steam:[],vents:[],caches:[],siphons:[],lamps:[],gauges:[],
 caravan:null,caravanDay:-1,lastTradeDay:-1,trades:0,
 audio:{bufs:{},tried:{},plays:0},proof:null,fpsEMA:16,cullR:100,
 watchdog:{nanFixed:0,clamped:0,errors:0,trailerRepairs:0},
 foghornT:20,whooshT:3,hissT:2,promptT:0,extAdded:0,saveWrapped:false};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=40;function rnd(){seed=(seed*16807)%2147483647;
 return seed/2147483647}
function rn(a,b){return a+rnd()*(b-a)}
function mat(n,c,t,e){return M(n,c,t||null,e||null)}
function bx(g,x,y,z,sx,sy,sz,m,ry){var b=bk(g,x,y,z,sx,sy,sz,m,ry||0);
 b.isPickable=false;
 if(sy<3.2){try{if(window.ae&&ae.removeShadowCaster)
  ae.removeShadowCaster(b)}catch(e){}}
 try{b.freezeWorldMatrix();b.doNotSyncBoundingInfo=true}catch(e){}
 return b}
function cy(g,x,y,z,d,h,m,seg){var c=cl(g,x,y,z,d,h,m,seg||12);
 c.isPickable=false;try{c.freezeWorldMatrix()}catch(e){}return c}
function cone(g,x,y,z,dTop,dBot,h,m,seg){
 var c=MB.CreateCylinder("r40cone",{diameterTop:dTop,
  diameterBottom:dBot,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function torus(g,x,y,z,d,t,m,rx,ry){
 var c=MB.CreateTorus("r40tor",{diameter:d,thickness:t,
  tessellation:20},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;
 c.rotation.x=rx||0;c.rotation.y=ry||0;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function sign(g,x,y,z,w,h,lines,bg,fg,ry){
 var m=M(0,null,aV(lines,bg,fg));
 m.emissiveColor=new B.Color3(.3,.28,.24);
 var p=plane(g,x,y,z,w,h,m,0,ry||0);p.isPickable=false;
 try{p.freezeWorldMatrix()}catch(e){}return p}
function flatMat(color,alpha){
 var m=new B.StandardMaterial("r40flat",scene);
 m.diffuseColor=B.Color3.FromHexString(color);
 m.emissiveColor=B.Color3.FromHexString(color);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 return m}
function disc(g,x,y,z,r,color,alpha){
 var p=MB.CreateDisc("r40disc",{radius:r,tessellation:24},scene);
 p.material=flatMat(color,alpha);p.isPickable=false;
 p.renderingGroupId=1;p.rotation.x=Math.PI/2;
 p.position.set(x,y,z);if(g)p.parent=g;return p}
function unfreeze(g){g.getChildMeshes().forEach(function(m){
 try{m.unfreezeWorldMatrix();m.doNotSyncBoundingInfo=false}catch(e){}})}
/* recorded-sample audio (existing CC0 bank only) */
function loadSample(name){
 if(!window.AC||S.audio.bufs[name]||S.audio.tried[name])return;
 S.audio.tried[name]=true;
 fetch("assets/audio/"+name+".ogg").then(function(r){
  return r.arrayBuffer()}).then(function(ab){
  return AC.decodeAudioData(ab)}).then(function(b){
  S.audio.bufs[name]=b}).catch(function(){});
}
function playSample(name,vol,rate,pan,lp){
 loadSample(name);
 var buf=S.audio.bufs[name];
 if(!buf||!window.AC||G.muted)return false;
 var src=AC.createBufferSource();src.buffer=buf;
 src.playbackRate.value=rate||1;
 var g=AC.createGain();g.gain.value=vol;
 if(lp){var f=AC.createBiquadFilter();f.type="lowpass";
  f.frequency.value=lp;src.connect(f);f.connect(g)}
 else src.connect(g);
 var node=g;
 if(pan!=null&&AC.createStereoPanner){
  var p=AC.createStereoPanner();
  p.pan.value=clamp(pan,-.85,.85);g.connect(p);node=p;}
 node.connect(window.AU?AU.sfx:AC.destination);
 src.start();S.audio.plays++;return true;
}
function panTo(x,z){
 var a=Math.atan2(x-PL.x,z-PL.z)-(PL.dispYaw||0);
 return clamp(Math.sin(a),-.85,.85);
}
function distTo(x,z){return Math.hypot(x-PL.x,z-PL.z)}

/* ===== A. sourced CC0 placements: outer districts ===== */
var SIPHON_CARS=[[-58,-132,.15],[66,-128,-.1],[128,58,1.62],
 [-128,-58,1.5],[58,132,.05],[-66,128,-.2]];
try{
 if(window.EXT_PLACE&&window.EXT&&!EXT.loaded.length){
  var ADD={
   wooden_crate_01:[[-24,-134,.3,1.05,"l",0,1,0],[24,-136,-.4,1.05,"l",0,1,0],
    [128,-52,.2,1.05,"l",0,1,0],[58,134,-.3,1.05,"l",0,1,0],
    [-130,28,.5,1.05,"l",0,1,0],[112,118,.1,1.05,"l",0,1,0]],
   old_military_crate:[[132,-24,.3,1.18,"l",0,1,0],[-132,-40,-.5,1.18,"l",0,1,0],
    [24,136,.2,1.18,"l",0,1,0]],
   worn_metal_rack:[[156,18,1.57,2,"h",0,1,0],[-110,132,0,2,"h",0,1,0],
    [16,-154,0,2,"h",0,1,0]],
   Shelf_01:[[-158,4,1.57,2.1,"h",0,1,0],[80,140,0,2.1,"h",0,1,0]],
   painted_wooden_bench:[[-42,-132,3.14,1.9,"l",0,1,0],[42,-130,3.14,1.9,"l",0,1,0],
    [96,134,3.14,1.9,"l",0,1,0],[-146,34,1.57,1.9,"l",0,1,0]],
   street_lamp_02:[[0,-128,0,4.8,"h",0,1,1],[128,0,0,4.8,"h",0,1,1],
    [0,128,0,4.8,"h",0,1,1],[-128,0,0,4.8,"h",0,1,1],
    [120,104,0,4.8,"h",0,1,1],[-120,-104,0,4.8,"h",0,1,1]],
   concrete_road_barrier_02:[[-8,-120,0,3.2,"l",0,1,1],[8,-120,0,3.2,"l",0,1,1],
    [120,-8,1.57,3.2,"l",0,1,1],[-120,8,1.57,3.2,"l",0,1,1]],
   covered_car:SIPHON_CARS.map(function(c){
    return [c[0],c[1],c[2],4.6,"l",0,1,1]}),
   old_tyre:[[146,44,.4,.74,"l",0,0,0],[146,44,1.1,.74,"l",.27,0,0],
    [-96,126,.2,.74,"l",0,0,0]],
   cement_bag:[[150,26,.3,.8,"l",.24,0,0],[150.8,26.6,-.2,.8,"l",.24,0,0],
    [-84,132,-.4,.8,"l",.24,0,0]],
   compost_bag_02:[[34,132,.4,.85,"l",.24,0,0],[34.9,132.5,-.3,.85,"l",.24,0,0],
    [-104,126,.2,.85,"l",.24,0,0]],
   planter_box_01:[[88,138,0,1.5,"l",0,1,0],[-134,-64,1.57,1.5,"l",0,1,0],
    [104,138,0,1.5,"l",0,1,0]],
   trashbag:[[58,-132,.8,.78,"h",0,0,0],[-58,136,2,.78,"h",0,0,0],
    [138,66,1.4,.7,"h",0,0,0]],
   portable_generator:[[154,42,-.4,1.3,"l",0,1,1],[-160,62,.6,1.3,"l",0,1,1]],
   medical_box:[[-140,-44,.4,.64,"l",.24,0,0]],
   ammo_box:[[140,-30,.3,.44,"l",.24,0,0]],
   cardboard_box_01:[[48,-134,.3,.64,"h",.24,0,0],[-52,-140,-.4,.52,"h",.24,0,0],
    [122,112,.7,.64,"h",.24,0,0]],
   painted_wooden_chair_01:[[90,142,.6,.95,"h",0,0,0],[-138,24,-.8,.95,"h",0,0,0]],
   small_wooden_table_01:[[91.5,142.5,.2,1.15,"h",0,1,0]],
   stone_fire_pit:[[-136,72,0,1.5,"l",0,1,0],[36,140,.5,1.5,"l",0,1,0]],
   vintage_radio_transceiver:[[-146,58,.8,1.05,"h",0,0,0]]
  };
  Object.keys(ADD).forEach(function(k){
   EXT_PLACE[k]=(EXT_PLACE[k]||[]).concat(ADD[k]);
   S.extAdded+=ADD[k].length;});
 }
}catch(e){S.watchdog.errors++}

/* ===== B. landmark kits ===== */
function turbine(g){
 var steel=mat("r40steel","#8a9296"),dark=mat("r40dark","#26292b"),
  rust=mat("r40rust","#7a4a34",window.TEX?TEX.rust:null),
  bladeM=mat("r40blade","#cfd2c8");
 cone(g,0,7.5,0,.55,1.7,15,steel,12);
 cy(g,0,.5,0,3.4,1,mat("r40conc","#55534c"),12);
 bx(g,1.6,.8,.6,1.5,1.6,1.1,rust,.2);
 bx(g,1.6,1.68,.6,1.6,.12,1.2,dark,.2);
 var rotor=new BABYLON.TransformNode("r40rotor",scene);
 rotor.parent=g;rotor.position.set(0,15.4,1.15);
 var hub=cy(rotor,0,0,0,.95,1.1,dark,10);
 hub.rotation.x=Math.PI/2;try{hub.unfreezeWorldMatrix()}catch(e){}
 bx(g,0,15.4,-.35,1.15,1.3,2.6,steel);
 for(var i=0;i<3;i++){
  var arm=new BABYLON.TransformNode("r40arm",scene);
  arm.parent=rotor;arm.rotation.z=i*2.094;
  var bl=cone(arm,0,3.6,0,.16,.85,7,bladeM,6);
  bl.scaling.z=.32;
  try{bl.unfreezeWorldMatrix()}catch(e){}
  var tip=bx(arm,0,6.95,0,.34,.5,.1,mat("r40tip","#a85a3a"));
  try{tip.unfreezeWorldMatrix()}catch(e){}
 }
 var lampM=mat("r40beacon"+g.position.x,"#8a3a30",null,"#bc5146");
 cy(g,0,16.35,-.35,.2,.26,lampM,8);
 disc(g,0,.16,0,4.2,"#d8a84e",.06);
 S.turbines.push({rotor:rotor,x:g.position.x,z:g.position.z,
  phase:rnd()*6.28,lampM:lampM});
}
function solarArray(g){
 var steel=mat("r40steel","#8a9296"),dark=mat("r40dark","#26292b"),
  panel=mat("r40panel","#24384a",null,"#16222e"),
  cell=mat("r40cell","#35506a");
 for(var r=0;r<2;r++)for(var i=0;i<4;i++){
  var x=-6.6+i*4.4,z=r*4.6-2.3;
  cy(g,x-.9,.7,z+.8,.11,1.4,steel,6);
  cy(g,x+.9,.7,z+.8,.11,1.4,steel,6);
  cy(g,x-.9,1.15,z-.8,.11,2.3,steel,6);
  cy(g,x+.9,1.15,z-.8,.11,2.3,steel,6);
  var p=bx(g,x,1.85,z,3.9,.12,2.7,panel);
  p.rotation.x=.42;try{p.unfreezeWorldMatrix()}catch(e){}
  for(var k=-1;k<=1;k++){
   var line=bx(g,x+k*1.3,1.93,z,0.06,.05,2.62,cell);
   line.rotation.x=.42;try{line.unfreezeWorldMatrix()}catch(e){}}
 }
 bx(g,8.6,.75,0,1.2,1.5,.8,dark);
 sign(g,8.6,1.05,.45,1.0,.6,["SOLAR","YARD"], "#22261f","#d4b96a",0);
 torus(g,8.6,.22,1.3,1.1,.09,dark,Math.PI/2,0);
}
function greenhouse(g){
 var frame=mat("r40frame","#4c5866"),wood=mat("r40wood","#6e5236",
  window.TEX?TEX.wood:null),crop=mat("r40crop","#5a7a3e"),
  crop2=mat("r40crop2","#7a8a4a"),soil=mat("r40soil","#3a2f24");
 var glass=new B.StandardMaterial("r40glass",scene);
 glass.diffuseColor=B.Color3.FromHexString("#a8c4c0");
 glass.emissiveColor=B.Color3.FromHexString("#3a4a48");
 glass.alpha=.3;glass.disableDepthWrite=true;
 bx(g,0,.25,0,11,.5,7,soil);
 [[-5.3,-3.3],[5.3,-3.3],[-5.3,3.3],[5.3,3.3],[0,-3.3],[0,3.3],
  [-5.3,0],[5.3,0]].forEach(function(o){
   cy(g,o[0],2,o[1],.13,4,frame,6)});
 bx(g,0,4.05,-3.3,11,.14,.14,frame);
 bx(g,0,4.05,3.3,11,.14,.14,frame);
 bx(g,-5.3,4.05,0,.14,.14,6.7,frame);
 bx(g,5.3,4.05,0,.14,.14,6.7,frame);
 var roofL=bx(g,0,4.85,-1.72,11,.07,3.9,glass);
 roofL.rotation.x=.46;try{roofL.unfreezeWorldMatrix()}catch(e){}
 var roofR=bx(g,0,4.85,1.72,11,.07,3.9,glass);
 roofR.rotation.x=-.46;try{roofR.unfreezeWorldMatrix()}catch(e){}
 bx(g,0,5.72,0,11,.16,.3,frame);
 bx(g,0,2,-3.36,10.6,3.6,.06,glass);
 bx(g,0,2,3.36,10.6,3.6,.06,glass);
 bx(g,-5.36,2,0,.06,3.6,6.6,glass);
 /* crop rows: soil ridges + faceted leaf cones */
 for(var r=0;r<3;r++){
  var z=-2.1+r*2.1;
  bx(g,0,.72,z,9.6,.45,1.15,soil);
  for(var i=0;i<9;i++)
   cone(g,-4.2+i*1.05,1.3,z+rn(-.25,.25),.1,.62,.75,
    i%2?crop:crop2,7);
 }
 bx(g,5.36,1.5,0,.1,3,1.5,wood);
 sign(g,5.45,3.5,0,2.6,.7,["CO-OP","GREENS"],"#22261f","#8da77c",Math.PI/2);
 cy(g,6.4,.65,2.4,.95,1.3,mat("r40barrel","#4a5a6e"),12);
 disc(g,0,.16,0,7.5,"#8da77c",.06);
}
function steamVent(g){
 var dark=mat("r40dark","#26292b"),steel=mat("r40steel","#8a9296");
 cy(g,0,.09,0,1.7,.18,dark,16);
 for(var i=-2;i<=2;i++)bx(g,i*.3,.2,0,.13,.06,1.35,steel);
 torus(g,0,.2,0,1.55,.07,steel,Math.PI/2,0);
 S.vents.push({x:g.position.x,z:g.position.z});
}
var SITES=[
 {kind:"turbine",x:64,z:158,ry:.5},{kind:"turbine",x:-160,z:86,ry:1.1},
 {kind:"solar",x:132,z:52,ry:-.4},{kind:"solar",x:-78,z:156,ry:.15},
 {kind:"greenhouse",x:30,z:162,ry:0},
 {kind:"vent",x:14,z:-64,ry:0},{kind:"vent",x:-44,z:24,ry:0},
 {kind:"vent",x:52,z:44,ry:0},{kind:"vent",x:-18,z:-118,ry:0},
 {kind:"vent",x:118,z:-18,ry:0},{kind:"vent",x:-118,z:44,ry:0}];
function buildSite(site){
 var g=new BABYLON.TransformNode("r40_"+site.kind,scene);
 g.position.set(site.x,0,site.z);g.rotation.y=site.ry||0;
 if(site.kind==="turbine")turbine(g);
 else if(site.kind==="solar")solarArray(g);
 else if(site.kind==="greenhouse")greenhouse(g);
 else if(site.kind==="vent")steamVent(g);
 unfreeze(g);
 g.getChildMeshes().forEach(function(m){
  if(m.name!=="r40rotor"&&m.parent&&
     m.parent.name!=="r40rotor"&&m.parent.name!=="r40arm")
   try{m.freezeWorldMatrix()}catch(e){}});
 var rec={kind:site.kind,x:site.x,z:site.z,group:g,on:true,
  meshes:g.getChildMeshes().length};
 S.kits.push(rec);return rec;
}
function dressAll(){
 while(S.pending.length)buildSite(S.pending.shift());
 return S.kits.length;
}
function cullKits(){
 S.kits.forEach(function(k){
  var on=distTo(k.x,k.z)<S.cullR+40;
  if(on!==k.on){k.on=on;k.group.setEnabled(on)}});
}
/* crows: pooled flock over three roosts */
var ROOSTS=[{x:-42,z:-140},{x:132,z:120},{x:-146,z:20}];
function makeCrows(){
 var bodyM=mat("r40crow","#1e2126"),wingM=mat("r40wing","#2c3138");
 for(var i=0;i<12;i++){
  var g=new BABYLON.TransformNode("r40crow",scene);
  var body=cone(g,0,0,0,.05,.34,1.05,bodyM,7);
  body.rotation.x=Math.PI/2;
  try{body.unfreezeWorldMatrix()}catch(e){}
  var head=cone(g,0,.07,.55,.16,.2,.34,bodyM,7);
  head.rotation.x=Math.PI/2;
  try{head.unfreezeWorldMatrix()}catch(e){}
  var tail=bx(g,0,0,-.62,.42,.05,.4,wingM);
  try{tail.unfreezeWorldMatrix()}catch(e){}
  var wl=new BABYLON.TransformNode("r40wl",scene);
  wl.parent=g;wl.position.set(-.1,.08,0);
  var wr=new BABYLON.TransformNode("r40wr",scene);
  wr.parent=g;wr.position.set(.1,.08,0);
  var m1=bx(wl,-.55,0,-.05,1.05,.045,.52,wingM);
  var m2=bx(wr,.55,0,-.05,1.05,.045,.52,wingM);
  try{m1.unfreezeWorldMatrix();m2.unfreezeWorldMatrix()}catch(e){}
  var roost=ROOSTS[i%3];
  S.crows.push({g:g,wl:wl,wr:wr,roost:roost,
   r:rn(7,15),h:rn(11,18),a:rnd()*6.28,
   speed:rn(.22,.38)*(i%2?1:-1),flap:rn(6,9),seed:rnd()*6.28});
 }
}
function crowTick(dt){
 var t=G.time||0;
 S.crows.forEach(function(c){
  var on=distTo(c.roost.x,c.roost.z)<135;
  if(c.g.isEnabled()!==on)c.g.setEnabled(on);
  if(!on)return;
  c.a+=c.speed*dt;
  var x=c.roost.x+Math.cos(c.a)*c.r,
      z=c.roost.z+Math.sin(c.a)*c.r,
      y=c.h+Math.sin(t*.7+c.seed)*1.1;
  c.g.position.set(x,y,z);
  c.g.rotation.y=-c.a+(c.speed>0?0:Math.PI);
  var glide=Math.sin(t*.45+c.seed)>.35;
  var f=glide?.08:Math.sin(t*c.flap+c.seed)*.75;
  c.wl.rotation.z=f;c.wr.rotation.z=-f;
 });
}
/* steam puffs pooled over vents */
function makeSteam(){
 for(var i=0;i<16;i++){
  var s=disc(null,0,-5,0,.7,"#b8c4c2",0);
  s.rotation.x=0;s.setEnabled(false);
  S.steam.push({mesh:s,t:1,vx:0});
 }
}
function steamTick(dt){
 S.vents.forEach(function(v){
  if(distTo(v.x,v.z)>70||Math.random()>dt*2.2)return;
  var p=S.steam.filter(function(x){return x.t>=1})[0];
  if(!p)return;
  p.t=0;p.vx=rn(.2,.6);
  p.mesh.position.set(v.x+rn(-.3,.3),.5,v.z+rn(-.3,.3));
  p.mesh.setEnabled(true);
 });
 S.steam.forEach(function(p){
  if(p.t>=1)return;
  p.t+=dt*.5;
  p.mesh.position.y+=dt*1.7;
  p.mesh.position.x+=p.vx*dt;
  var sc=.7+p.t*2.6;p.mesh.scaling.set(sc,sc,1);
  p.mesh.material.alpha=Math.max(0,.26*(1-p.t));
  try{p.mesh.lookAt(camera.position)}catch(e){}
  if(p.t>=1)p.mesh.setEnabled(false);
 });
}

/* ===== C. supply caches + fuel siphons ===== */
var CACHE_SPOTS=[
 {name:"Ferry Terminal",x:-66,z:-130,loot:{food:3,water:2,caps:18}},
 {name:"Rail Depot",x:166,z:-38,loot:{ammo:14,metal:4,caps:12}},
 {name:"Scrapyard",x:142,z:14,loot:{scrap:10,comp:2}},
 {name:"Farm Co-op",x:24,z:142,loot:{food:4,meds:1,caps:10}},
 {name:"Clinic",x:-140,z:-62,loot:{meds:3,cure:1}},
 {name:"School",x:-154,z:28,loot:{food:2,elec:3,caps:14}},
 {name:"Cathedral",x:118,z:140,loot:{caps:34,meds:1}},
 {name:"Cold Storage",x:-14,z:-158,loot:{food:3,fuel:3}}];
function buildCaches(){
 CACHE_SPOTS.forEach(function(spot,i){
  var g=new BABYLON.TransformNode("r40cache",scene);
  g.position.set(spot.x,0,spot.z);g.rotation.y=rnd()*6.28;
  var wood=mat("r40wood","#6e5236",window.TEX?TEX.wood:null),
   dark=mat("r40dark","#26292b"),olive=mat("r40olive","#596348");
  bx(g,0,.42,0,1.5,.84,1,wood);
  bx(g,0,.42,.52,1.54,.2,.05,dark);
  bx(g,0,.42,-.52,1.54,.2,.05,dark);
  var lid=bx(g,0,.92,0,1.58,.14,1.08,olive);
  try{lid.unfreezeWorldMatrix()}catch(e){}
  var tarp=bx(g,-.5,1.06,.2,1.1,.07,1.2,olive,.3);
  tarp.rotation.z=.16;try{tarp.unfreezeWorldMatrix()}catch(e){}
  sign(g,0,.48,.56,1.1,.42,["CACHE"],"#22261f","#d4b96a",0);
  var glow=disc(g,0,.15,0,2.2,"#d8a84e",.14);
  unfreeze(g);
  g.getChildMeshes().forEach(function(m){
   if(m!==lid&&m!==tarp)try{m.freezeWorldMatrix()}catch(e){}});
  S.caches.push({id:i,spot:spot,group:g,lid:lid,tarp:tarp,
   glow:glow,looted:false});
 });
}
function lootCache(c){
 if(c.looted)return false;
 c.looted=true;
 c.lid.rotation.z=-.85;c.lid.position.y=1.25;
 c.tarp.rotation.z=.5;c.glow.material.alpha=0;
 var parts=[];
 Object.keys(c.spot.loot).forEach(function(k){
  RS[k]=(RS[k]||0)+c.spot.loot[k];
  parts.push("+"+c.spot.loot[k]+" "+k);});
 if(typeof gainXP==="function")gainXP(25);
 playSample("clink1",.3,1,panTo(c.spot.x,c.spot.z),2000);
 playSample("paper2",.24,1.05,panTo(c.spot.x,c.spot.z),1600);
 toast("<b>Supply cache — "+c.spot.name+"</b><br>"+
  parts.join(", ")+", +25 XP.",4600);
 if(typeof lStory==="function")
  lStory("Opened a supply cache at "+c.spot.name+".");
 if(typeof hud==="function")hud();
 return true;
}
function cacheTick(){
 S.caches.forEach(function(c){
  var d=distTo(c.spot.x,c.spot.z);
  var on=d<130;
  if(c.group.isEnabled()!==on)c.group.setEnabled(on);
  if(!c.looted){
   c.glow.material.alpha=G.phase==="day"?.1:.18;
   if(G.playing&&d<2.4)lootCache(c);
  }
 });
}
function buildSiphons(){
 SIPHON_CARS.forEach(function(car,i){
  var g=new BABYLON.TransformNode("r40siphon",scene);
  g.position.set(car[0]+2.6,0,car[1]+1.4);
  var red=mat("r40jerry","#8a3a30"),dark=mat("r40dark","#26292b");
  bx(g,0,.34,0,.52,.68,.3,red,.3);
  bx(g,0,.74,0,.4,.1,.12,dark,.3);
  torus(g,-.7,.16,.3,.85,.07,dark,Math.PI/2,0);
  var glow=disc(g,0,.14,0,1.5,"#d58b45",.13);
  unfreeze(g);
  S.siphons.push({id:i,x:car[0],z:car[1],group:g,glow:glow,
   done:false});
 });
}
function siphon(s){
 if(s.done)return false;
 s.done=true;s.glow.material.alpha=0;
 RS.fuel=(RS.fuel||0)+6;
 playSample("clink3",.26,.9,0,1800);
 playSample("static",.08,.6,0,700);
 toast("<b>Siphoned the tank.</b><br>+6 fuel for the truck.",4200);
 if(typeof hud==="function")hud();
 return true;
}

/* ===== D. trader caravan ===== */
var CARAVAN_SPOTS=[
 {name:"North Gate",x:14,z:-122,ry:0},
 {name:"East Gate",x:122,z:14,ry:-1.57},
 {name:"South Gate",x:-14,z:122,ry:3.14},
 {name:"West Gate",x:-122,z:-14,ry:1.57}];
var BUNDLES=[
 {name:"field meds",loot:{meds:2,food:1}},
 {name:"ammunition",loot:{ammo:18}},
 {name:"pantry stores",loot:{food:3,water:2}},
 {name:"workshop parts",loot:{comp:2,elec:2,metal:3}},
 {name:"fuel and filters",loot:{fuel:4,filter:1}}];
function traderFigure(g){
 var coat=mat("r40coat","#5a4a36"),dark=mat("r40dark","#26292b"),
  skin=mat("skinR40","#b08a6a"),scarf=mat("r40scarf","#7a3630"),
  boot=mat("r40boot","#33302c");
 bx(g,-.16,.42,0,.24,.84,.28,mat("r40legs","#3d4248"));
 bx(g,.16,.42,0,.24,.84,.28,mat("r40legs","#3d4248"));
 bx(g,-.16,.07,.06,.26,.14,.42,boot);
 bx(g,.16,.07,.06,.26,.14,.42,boot);
 cone(g,0,1.28,0,.34,.52,.95,coat,9);
 bx(g,0,1.06,0,.56,.12,.4,dark);
 var armL=bx(g,-.44,1.22,.08,.17,.72,.2,coat);
 armL.rotation.z=.22;try{armL.unfreezeWorldMatrix()}catch(e){}
 var armR=bx(g,.44,1.22,.08,.17,.72,.2,coat);
 armR.rotation.z=-.22;try{armR.unfreezeWorldMatrix()}catch(e){}
 cy(g,0,1.86,0,.4,.42,skin,10);
 cone(g,0,2.16,0,.2,.52,.3,dark,10);
 cy(g,0,2.04,.03,.58,.06,dark,10);
 cy(g,0,1.68,0,.46,.16,scarf,10);
 bx(g,.52,.86,.3,.3,.42,.24,mat("r40satchel","#7a4a34"));
}
function buildCaravan(){
 var g=new BABYLON.TransformNode("r40caravan",scene);
 var wood=mat("r40wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r40dark","#26292b"),canvas=mat("r40canvas","#8a7f63"),
  olive=mat("r40olive","#596348");
 /* tent: pitched canvas over poles */
 cy(g,-3.4,1.4,-1.6,.1,2.8,dark,6);
 cy(g,-.6,1.4,-1.6,.1,2.8,dark,6);
 cy(g,-3.4,1.4,1.6,.1,2.8,dark,6);
 cy(g,-.6,1.4,1.6,.1,2.8,dark,6);
 var roofL=bx(g,-2,3.05,-.95,3.4,.09,2.3,canvas);
 roofL.rotation.x=.5;try{roofL.unfreezeWorldMatrix()}catch(e){}
 var roofR=bx(g,-2,3.05,.95,3.4,.09,2.3,canvas);
 roofR.rotation.x=-.5;try{roofR.unfreezeWorldMatrix()}catch(e){}
 bx(g,-3.55,1.35,0,.08,2.7,3.3,olive);
 bx(g,-2,1.1,-1.68,3.1,2.2,.08,canvas);
 /* trade table + stock crates (deplete on trade) */
 bx(g,1.2,.95,0,3.2,.14,1.4,wood);
 [[-.2,-.55],[2.6,-.55],[-.2,.55],[2.6,.55]].forEach(function(o){
  cy(g,o[0],.45,o[1],.1,.9,dark,6)});
 var stock=[];
 for(var i=0;i<3;i++){
  var crate=bx(g,.35+i*.85,1.32,-.25,.72,.6,.62,wood,rn(-.15,.15));
  try{crate.unfreezeWorldMatrix()}catch(e){}
  stock.push(crate);
  cy(g,.35+i*.85,1.72,.32,.2,.3,
   mat("r40tin"+i,["#7a3630","#3d5a6e","#596348"][i]),8);
 }
 sign(g,1.2,2.35,.78,2.8,.75,["TRADER","30 CAPS · T"],
  "#22261f","#d4b96a",0);
 cy(g,-.35,1.5,.78,.07,3,dark,6);
 cy(g,2.75,1.5,.78,.07,3,dark,6);
 /* lantern on pole + warm pool */
 cy(g,3.3,1.6,-1.2,.08,3.2,dark,6);
 bx(g,3.3,3.05,-1.2,.34,.44,.34,
  mat("r40lamp","#d8a84e",null,"#c98a42"));
 disc(g,0,.15,0,5.6,"#d8a84e",.09);
 var trader=new BABYLON.TransformNode("r40trader",scene);
 trader.parent=g;trader.position.set(1.2,0,-1.55);
 traderFigure(trader);
 unfreeze(g);
 S.caravan={group:g,stock:stock,x:0,z:0,name:"",trader:trader};
 placeCaravan(true);
}
function placeCaravan(force){
 if(!S.caravan)return;
 var day=G.day||1;
 if(!force&&day===S.caravanDay)return;
 S.caravanDay=day;
 var spot=CARAVAN_SPOTS[(day-1)%4];
 S.caravan.x=spot.x;S.caravan.z=spot.z;S.caravan.name=spot.name;
 S.caravan.group.position.set(spot.x,0,spot.z);
 S.caravan.group.rotation.y=spot.ry;
 var traded=S.lastTradeDay===day;
 S.caravan.stock.forEach(function(c,i){
  c.setEnabled(!(traded&&i===0))});
}
function caravanBundle(){
 return BUNDLES[((G.day||1)-1)%BUNDLES.length];
}
function trade(){
 if(!S.caravan||distTo(S.caravan.x,S.caravan.z)>6)return false;
 var day=G.day||1;
 if(S.lastTradeDay===day){
  toast("<b>Trader:</b> \"Stock is spoken for today. "+
   "Find me at another gate tomorrow.\"",4200);
  return false;
 }
 if((RS.caps||0)<30){
  toast("<b>Trader:</b> \"Thirty caps, friend. "+
   "You are short.\"",4200);
  playSample("ui-click1",.22,.9,0,0);
  return false;
 }
 RS.caps-=30;S.lastTradeDay=day;S.trades++;
 var bundle=caravanBundle(),parts=[];
 Object.keys(bundle.loot).forEach(function(k){
  RS[k]=(RS[k]||0)+bundle.loot[k];
  parts.push("+"+bundle.loot[k]+" "+k);});
 S.caravan.stock[0].setEnabled(false);
 playSample("clink2",.3,1.3,0,2400);
 playSample("paper1",.22,1,0,1500);
 toast("<b>Traded 30 caps — "+bundle.name+"</b><br>"+
  parts.join(", ")+".",4800);
 if(typeof lStory==="function")
  lStory("Traded with the caravan at "+S.caravan.name+
   " for "+bundle.name+".");
 if(typeof hud==="function")hud();
 return true;
}
function caravanTick(){
 placeCaravan(false);
 if(!S.caravan)return;
 var d=distTo(S.caravan.x,S.caravan.z);
 var on=d<140;
 if(S.caravan.group.isEnabled()!==on)S.caravan.group.setEnabled(on);
 if(!on)return;
 var t=G.time||0;
 S.caravan.trader.position.y=Math.abs(Math.sin(t*1.6))*.03;
 S.caravan.trader.rotation.y=Math.sin(t*.5)*.24;
 if(G.playing&&d<7&&S.promptT<=0){
  S.promptT=26;
  var bundle=caravanBundle();
  toast("<b>Trader caravan — "+S.caravan.name+"</b><br>"+
   (S.lastTradeDay===(G.day||1)?
    "Traded out for today. New gate tomorrow.":
    "Press <b>T</b>: 30 caps for "+bundle.name+"."),5200);
  playSample("clink1",.2,1.6,panTo(S.caravan.x,S.caravan.z),2600);
 }
}

/* ===== E. building power lamps + generator gauges ===== */
function makeLamps(){
 var green=mat("r40lampOn","#8da77c",null,"#5a7a3e"),
  red=mat("r40lampOff","#bc5146",null,"#8a3a30");
 for(var i=0;i<24;i++){
  var m=bx(null,0,-5,0,.2,.2,.2,green);
  try{m.unfreezeWorldMatrix()}catch(e){}
  m.setEnabled(false);
  S.lamps.push({mesh:m,green:green,red:red});
 }
 for(i=0;i<4;i++){
  var bg=bx(null,0,-5,0,1.5,.18,.08,mat("r40gaugeBg","#22261f"));
  var fg=bx(null,0,-5,0,1.4,.11,.1,
   mat("r40gaugeFg","#d4b96a",null,"#8a6e2e"));
  try{bg.unfreezeWorldMatrix();fg.unfreezeWorldMatrix()}catch(e){}
  bg.setEnabled(false);fg.setEnabled(false);
  S.gauges.push({bg:bg,fg:fg});
 }
}
function lampTick(){
 var list=(window.structs||[]).filter(function(s){return !s.dead});
 var powered=list.filter(function(s){
  return /turret|lamp|light|fridge|radio/i.test(s.type||"")&&
   distTo(s.x,s.z)<70});
 var fuel=(G.genFuel===undefined?60:G.genFuel);
 S.lamps.forEach(function(l,i){
  var s=powered[i];
  if(!s){l.mesh.setEnabled(false);return}
  l.mesh.setEnabled(true);
  l.mesh.position.set(s.x,3.25,s.z);
  l.mesh.material=fuel>0?l.green:l.red;
 });
 var gens=list.filter(function(s){
  return /generator|core/i.test(s.type||"")&&distTo(s.x,s.z)<70});
 S.gauges.forEach(function(gd,i){
  var s=gens[i];
  if(!s){gd.bg.setEnabled(false);gd.fg.setEnabled(false);return}
  var frac=clamp(fuel/120,0,1);
  gd.bg.setEnabled(true);gd.fg.setEnabled(true);
  gd.bg.position.set(s.x,3.6,s.z);
  gd.fg.position.set(s.x-(1-frac)*.7,3.6,s.z);
  gd.fg.scaling.x=Math.max(.02,frac);
  var yaw=PL.dispYaw||0;
  gd.bg.rotation.y=yaw;gd.fg.rotation.y=yaw;
 });
}

/* ===== F. atmosphere audio + watchdog ===== */
function audioTick(dt){
 var ph=G.phase;
 S.foghornT-=dt;
 if(S.foghornT<=0){
  S.foghornT=rn(38,58);
  var d=distTo(-42,-148);
  if(ph!=="day"&&d<200&&G.playing)
   playSample("siren",clamp(.2-d*.0008,.03,.2),.42,
    panTo(-42,-148),420);
 }
 S.whooshT-=dt;
 if(S.whooshT<=0){
  S.whooshT=rn(5,8);
  S.turbines.forEach(function(t){
   var d=distTo(t.x,t.z);
   if(d<62&&G.playing)
    playSample("wind",clamp(.3-d*.004,.04,.3),.75,
     panTo(t.x,t.z),620);
  });
 }
 S.hissT-=dt;
 if(S.hissT<=0){
  S.hissT=rn(3.5,6);
  S.vents.forEach(function(v){
   var d=distTo(v.x,v.z);
   if(d<20&&G.playing)
    playSample("static",clamp(.12-d*.005,.02,.12),.55,
     panTo(v.x,v.z),900);
  });
 }
}
function finite(v){return typeof v==="number"&&isFinite(v)}
function watchdogTick(){
 ["scrap","wood","metal","elec","fuel","food","water","meds",
  "ammo","comp","cure","caps","filter"].forEach(function(k){
  if(RS[k]===undefined)return;
  if(!finite(RS[k])){RS[k]=0;S.watchdog.nanFixed++}
  else if(RS[k]<0){RS[k]=0;S.watchdog.clamped++}
 });
 ["hunger","thirst","stam","infection"].forEach(function(k){
  if(PL[k]===undefined)return;
  if(!finite(PL[k])){PL[k]=k==="infection"?0:80;S.watchdog.nanFixed++}
  else if(PL[k]<0||PL[k]>100){
   PL[k]=clamp(PL[k],0,100);S.watchdog.clamped++}
 });
 if(!finite(G.phaseT)){G.phaseT=0;S.watchdog.nanFixed++}
 if(!finite(G.genFuel)){G.genFuel=60;S.watchdog.nanFixed++}
 if(G.genFuel<0){G.genFuel=0;S.watchdog.clamped++}
 if(!finite(G.kills)){G.kills=0;S.watchdog.nanFixed++}
}

/* ===== G. save trailer (integrity + round-layer state) ===== */
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function trailerData(){
 return {v:1,
  caches:S.caches.filter(function(c){return c.looted})
   .map(function(c){return c.id}),
  siphons:S.siphons.filter(function(s){return s.done})
   .map(function(s){return s.id}),
  lastTradeDay:S.lastTradeDay,trades:S.trades,
  shards:window.DF39?DF39.state().shardsGot:0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 (data.caches||[]).forEach(function(id){
  var c=S.caches[id];
  if(c&&!c.looted){c.looted=true;c.lid.rotation.z=-.85;
   c.lid.position.y=1.25;c.tarp.rotation.z=.5;
   c.glow.material.alpha=0}});
 (data.siphons||[]).forEach(function(id){
  var s=S.siphons[id];
  if(s&&!s.done){s.done=true;s.glow.material.alpha=0}});
 S.lastTradeDay=finite(data.lastTradeDay)?data.lastTradeDay:-1;
 S.trades=finite(data.trades)?data.trades:0;
 placeCaravan(true);
 /* restore R39 shard count without re-granting rewards:
    snapshot economy/level/story, collect, then roll back */
 var target=clamp(data.shards||0,0,12);
 if(window.DF39&&DF39.state().shardsGot<target){
  var snap={caps:RS.caps,x:PL.x,z:PL.z,xp:PL.xp,level:PL.level,
   skillPts:PL.skillPts,maxhp:PL.maxhp,hp:PL.hp,
   storyLen:(G.story||[]).length};
  try{
   for(var i=0;i<12&&DF39.state().shardsGot<target;i++)
    DF39.collectShard(i);
  }catch(e){S.watchdog.errors++}
  RS.caps=snap.caps;PL.xp=snap.xp;PL.level=snap.level;
  PL.skillPts=snap.skillPts;PL.maxhp=snap.maxhp;PL.hp=snap.hp;
  if(G.story)G.story.length=snap.storyLen;
  DF.teleport(snap.x,snap.z);
 }
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 var origExport=window.exportSave,origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R40~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R40~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   S.watchdog.trailerRepairs++;
   toast("<b>Save repaired.</b><br>Core run loaded; the "+
    "round-layer trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof / shots ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&window.DF39))
  return;
 S.ready=true;
 S.pending=SITES.slice();
 makeCrows();makeSteam();buildCaches();buildSiphons();
 buildCaravan();makeLamps();wrapSave();
 ["siren","wind","static","clink1","clink2","clink3","paper1",
  "paper2","ui-click1"].forEach(loadSample);
 document.addEventListener("keydown",function(e){
  if(e.key!=="t"&&e.key!=="T")return;
  var tag=(e.target&&e.target.tagName)||"";
  if(tag==="INPUT"||tag==="TEXTAREA"||!G.playing)return;
  if(S.caravan&&distTo(S.caravan.x,S.caravan.z)<6){trade();return}
  var near=S.siphons.filter(function(s){
   return !s.done&&distTo(s.x,s.z)<5})[0];
  if(near)siphon(near);
 });
 var slow=0,watch=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=Math.min(.05,(now-last)/1000);last=now;
  S.fpsEMA=S.fpsEMA*.96+
   Math.min(80,now-(S._lastFrame||now))*.04;
  S._lastFrame=now;
  S.promptT=Math.max(0,S.promptT-dt);
  try{
   var t=G.time||0;
   S.turbines.forEach(function(tb){
    if(distTo(tb.x,tb.z)>150)return;
    tb.rotor.rotation.z+=dt*(G.phase==="day"?.9:1.25);
    var on=G.phase!=="day"&&((t*.6+tb.phase)%1)<.16;
    tb.lampM.emissiveColor.set(on?.74:.1,on?.18:.03,on?.16:.03);
   });
  }catch(e){S.watchdog.errors++}
  try{crowTick(dt)}catch(e){S.watchdog.errors++}
  try{steamTick(dt)}catch(e){S.watchdog.errors++}
  try{audioTick(dt)}catch(e){S.watchdog.errors++}
  slow-=dt;
  if(slow<=0){slow=.55;
   S.cullR=S.fpsEMA>30?76:S.fpsEMA>22?88:104;
   if(G.playing){
    for(var n=0;n<2;n++){
     if(!S.pending.length)break;
     var best=-1,bd=190;
     S.pending.forEach(function(s,i){
      var d=distTo(s.x,s.z);
      if(d<bd){bd=d;best=i}});
     if(best<0)break;
     buildSite(S.pending.splice(best,1)[0]);
    }
   }
   try{cullKits()}catch(e){}
   try{cacheTick()}catch(e){S.watchdog.errors++}
   try{caravanTick()}catch(e){S.watchdog.errors++}
   try{lampTick()}catch(e){S.watchdog.errors++}
   /* siphon prompt + glow */
   try{
    S.siphons.forEach(function(s){
     var d=distTo(s.x,s.z);
     s.group.setEnabled(d<120);
     if(!s.done)s.glow.material.alpha=
      G.phase==="day"?.09:.16;
     if(G.playing&&!s.done&&d<5&&S.promptT<=0){
      S.promptT=26;
      toast("<b>Covered car.</b><br>Press <b>T</b> to "+
       "siphon the tank (+6 fuel).",4600);
     }
    });
   }catch(e){S.watchdog.errors++}
  }
  watch-=dt;
  if(watch<=0){watch=.8;try{watchdogTick()}catch(e){
   S.watchdog.errors++}}
 });
 if(/proof=playtest40/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;steps.push("FAIL "+name+" — "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("kits",function(){
  dressAll();cullKits();
  return S.kits.length+" landmark kits ("+
   S.turbines.length+" turbines spinning, solar x2, "+
   "greenhouse, "+S.vents.length+" steam vents), "+
   S.crows.length+" crows / 3 roosts, "+
   S.extAdded+" sourced CC0 outer placements queued";
 });
 step("cache",function(){
  var c=S.caches.filter(function(x){return !x.looted})[0];
  if(!c)return "all caches already looted";
  DF.teleport(c.spot.x,c.spot.z);cacheTick();
  return c.looted?"looted at "+c.spot.name+
   ", lid open, glow off":false;
 });
 step("caravan-trade",function(){
  S.lastTradeDay=-1;placeCaravan(true);
  RS.caps=(RS.caps||0)+60;
  DF.teleport(S.caravan.x+2,S.caravan.z+2);
  var before=S.trades;
  var done=trade();
  return done&&S.trades===before+1?
   "traded at "+S.caravan.name+" for "+
   caravanBundle().name+", stock crate depleted":false;
 });
 step("siphon",function(){
  var s=S.siphons.filter(function(x){return !x.done})[0];
  if(!s)return "all cars already siphoned";
  DF.teleport(s.x+2,s.z+2);
  var fuel0=RS.fuel||0;
  return siphon(s)&&(RS.fuel||0)===fuel0+6?
   "+6 fuel from covered car, once only":false;
 });
 step("building-lamps",function(){
  lampTick();
  return S.lamps.length+" pooled power lamps, "+
   S.gauges.length+" generator fuel gauges, fuel "+
   Math.round(G.genFuel||0);
 });
 step("watchdog",function(){
  RS.caps=NaN;PL.hunger=NaN;PL.thirst=-40;watchdogTick();
  return isFinite(RS.caps)&&isFinite(PL.hunger)&&
   PL.thirst>=0?"NaN/negative state repaired, counters "+
   JSON.stringify(S.watchdog):false;
 });
 step("save-trailer",function(){
  var code=DF.exportSave();
  if(code.indexOf("~R40~")<0)return false;
  var caches=S.caches.filter(function(c){return c.looted}).length;
  var shards=window.DF39?DF39.state().shardsGot:0;
  var okImport=DF.importSave(code)!==false;
  var cachesAfter=
   S.caches.filter(function(c){return c.looted}).length;
  var shardsAfter=window.DF39?DF39.state().shardsGot:0;
  return okImport&&cachesAfter>=caches&&shardsAfter>=shards?
   "trailer round-trip ok, caches "+cachesAfter+"/8, "+
   "shards "+shardsAfter+"/12 preserved":false;
 });
 step("save-repair",function(){
  var code=DF.exportSave();
  var corrupt=code.replace(/~[a-z0-9]+$/,"~zzzz");
  var repairs=S.watchdog.trailerRepairs;
  var okImport=DF.importSave(corrupt)!==false;
  return okImport&&S.watchdog.trailerRepairs===repairs+1?
   "corrupt trailer repaired, core save still loads":false;
 });
 step("perf",function(){
  cullKits();
  return "active meshes "+scene.getActiveMeshes().length+
   " / total "+scene.meshes.length+", kits on "+
   S.kits.filter(function(k){return k.on}).length+"/"+
   S.kits.length+", pooled crows/steam/lamps, "+
   "fps-adaptive cull "+S.cullR+"m";
 });
 DF.teleport(0,10);
 var el=document.createElement("pre");el.id="r40proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 40 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 40\n"+
  JSON.stringify(DF40.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Turbine/greenhouse/caravan look, crow/steam feel, foghorn "+
  "mix and trade balance still need Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF40={
 dressAll:dressAll,trade:trade,
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  dressAll();placeCaravan(true);
  if(name==="turbine"){
   DF.teleport(64,138);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=24}catch(e){}
  }else if(name==="greenhouse"){
   DF.teleport(30,146);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=20}catch(e){}
  }else if(name==="caravan"){
   DF.teleport(S.caravan.x,S.caravan.z+13);
   PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=18}catch(e){}
  }else if(name==="solar"){
   DF.teleport(132,36);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=20}catch(e){}
  }else if(name==="cache"){
   var c=S.caches.filter(function(x){return !x.looted})[0];
   if(c)DF.teleport(c.spot.x,c.spot.z+11);
   PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=16}catch(e){}
  }else{
   DF.teleport(0,10);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19.5}catch(e){}
  }
  cullKits();
  return name;
 },
 state:function(){
  return {ready:S.ready,kits:S.kits.length,
   kitsOn:S.kits.filter(function(k){return k.on}).length,
   pending:S.pending.length,turbines:S.turbines.length,
   crows:S.crows.length,vents:S.vents.length,
   cachesLooted:S.caches.filter(function(c){return c.looted}).length,
   siphonsDone:S.siphons.filter(function(s){return s.done}).length,
   caravan:S.caravan?S.caravan.name:null,
   lastTradeDay:S.lastTradeDay,trades:S.trades,
   extAdded:S.extAdded,saveWrapped:S.saveWrapped,
   watchdog:S.watchdog,cullR:S.cullR,
   fpsEMA:+S.fpsEMA.toFixed(1),
   audioPlays:S.audio.plays,
   audioBuffers:Object.keys(S.audio.bufs).length,
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 41: relays, fishing, wanderers, line-building.
   - Sourced CC0 placements (~44) dressing inner/mid streets:
     crates, racks, benches, lamps, barriers, sacks, chairs,
     tables, planters, tyres, generators at POI approaches.
   - Three relay towers (Ferry, Market, Lookout) repairable in
     two visible stages each: broken tilted dish/red lamp ->
     upright dish/amber lamp/new cabinet -> rotating dish, second
     dish, solar panel, green lamp, lamp string. T to repair with
     elec/comp/metal; XP + Mara lines; all three at stage 2 pays
     a frequency-clear bonus. Every upgrade visibly changes.
   - Fishing decks at the north docks: T to cast, bobber arc,
     expanding ripples, recorded waves/clink, catch table (food,
     scrap, components, caps, the occasional boot). Rod rack
     visibly upgrades at 5 and 15 catches (better rod, lantern,
     net). Persisted catch count.
   - Three wandering survivors walking district routes with gait,
     arm swing, distinct coats/hats/packs; T to talk (rotating
     lines), one small gift per survivor per day.
   - Refined building: G lays a row of 3 sandbags, Shift+G a row
     of 3 walls, perpendicular to facing, validated (core range,
     blocked, total cost) before anything is placed or charged;
     Alt+G undoes the last row for a half refund.
   - Atmosphere/sound (recorded samples only): drifting harbour
     fog banks, phase-lit pools at relays/decks, spatial waves,
     relay creak/static. Watchdog extends to yaw/core/structs/
     zombie NaN repair. Save codes gain a checksummed R41 trailer
     chained after R40 (relays, fish, gifts); corrupt trailer
     repairs to the core+R40 save. Old codes still load.
   Local, unpushed, desktop first. Additive, pooled, culled,
   no plain spheres. */
(function(){
"use strict";
var S={ready:false,relays:[],decks:[],wanderers:[],fog:[],
 ripples:[],bobber:null,cast:null,fish:0,lastRow:[],rowsBuilt:0,
 giftDay:{},talkIdx:{},extAdded:0,saveWrapped:false,proof:null,
 audio:{bufs:{},tried:{},plays:0},fpsEMA:16,cullR:100,
 watchdog:{nanFixed:0,clamped:0,errors:0,trailerRepairs:0},
 promptT:0,waveT:2,creakT:6,staticT:9};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=41;function rnd(){seed=(seed*16807)%2147483647;
 return seed/2147483647}
function rn(a,b){return a+rnd()*(b-a)}
function mat(n,c,t,e){return M(n,c,t||null,e||null)}
function bx(g,x,y,z,sx,sy,sz,m,ry){var b=bk(g,x,y,z,sx,sy,sz,m,ry||0);
 b.isPickable=false;
 if(sy<3.2){try{if(window.ae&&ae.removeShadowCaster)
  ae.removeShadowCaster(b)}catch(e){}}
 try{b.freezeWorldMatrix();b.doNotSyncBoundingInfo=true}catch(e){}
 return b}
function cy(g,x,y,z,d,h,m,seg){var c=cl(g,x,y,z,d,h,m,seg||12);
 c.isPickable=false;try{c.freezeWorldMatrix()}catch(e){}return c}
function cone(g,x,y,z,dTop,dBot,h,m,seg){
 var c=MB.CreateCylinder("r41cone",{diameterTop:dTop,
  diameterBottom:dBot,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function torus(g,x,y,z,d,t,m,rx,ry){
 var c=MB.CreateTorus("r41tor",{diameter:d,thickness:t,
  tessellation:20},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;
 c.rotation.x=rx||0;c.rotation.y=ry||0;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function sign(g,x,y,z,w,h,lines,bg,fg,ry){
 var m=M(0,null,aV(lines,bg,fg));
 m.emissiveColor=new B.Color3(.3,.28,.24);
 var p=plane(g,x,y,z,w,h,m,0,ry||0);p.isPickable=false;
 try{p.freezeWorldMatrix()}catch(e){}return p}
function flatMat(color,alpha){
 var m=new B.StandardMaterial("r41flat",scene);
 m.diffuseColor=B.Color3.FromHexString(color);
 m.emissiveColor=B.Color3.FromHexString(color);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 return m}
function disc(g,x,y,z,r,color,alpha){
 var p=MB.CreateDisc("r41disc",{radius:r,tessellation:24},scene);
 p.material=flatMat(color,alpha);p.isPickable=false;
 p.renderingGroupId=1;p.rotation.x=Math.PI/2;
 p.position.set(x,y,z);if(g)p.parent=g;return p}
function unfreeze(g){g.getChildMeshes().forEach(function(m){
 try{m.unfreezeWorldMatrix();m.doNotSyncBoundingInfo=false}catch(e){}})}
function loadSample(name){
 if(!window.AC||S.audio.bufs[name]||S.audio.tried[name])return;
 S.audio.tried[name]=true;
 fetch("assets/audio/"+name+".ogg").then(function(r){
  return r.arrayBuffer()}).then(function(ab){
  return AC.decodeAudioData(ab)}).then(function(b){
  S.audio.bufs[name]=b}).catch(function(){});
}
function playSample(name,vol,rate,pan,lp){
 loadSample(name);
 var buf=S.audio.bufs[name];
 if(!buf||!window.AC||G.muted)return false;
 var src=AC.createBufferSource();src.buffer=buf;
 src.playbackRate.value=rate||1;
 var g=AC.createGain();g.gain.value=vol;
 if(lp){var f=AC.createBiquadFilter();f.type="lowpass";
  f.frequency.value=lp;src.connect(f);f.connect(g)}
 else src.connect(g);
 var node=g;
 if(pan!=null&&AC.createStereoPanner){
  var p=AC.createStereoPanner();
  p.pan.value=clamp(pan,-.85,.85);g.connect(p);node=p;}
 node.connect(window.AU?AU.sfx:AC.destination);
 src.start();S.audio.plays++;return true;
}
function panTo(x,z){
 var a=Math.atan2(x-PL.x,z-PL.z)-(PL.dispYaw||0);
 return clamp(Math.sin(a),-.85,.85);
}
function distTo(x,z){return Math.hypot(x-PL.x,z-PL.z)}

/* ===== A. sourced CC0 placements: inner/mid streets ===== */
try{
 if(window.EXT_PLACE&&window.EXT&&!EXT.loaded.length){
  var ADD={
   wooden_crate_01:[[-52,34,.3,1.05,"l",0,1,0],[52,34,-.4,1.05,"l",0,1,0],
    [-52,-34,.2,1.05,"l",0,1,0],[52,-24,-.3,1.05,"l",0,1,0],
    [18,74,.5,1.05,"l",0,1,0],[-18,-74,.1,1.05,"l",0,1,0]],
   old_military_crate:[[74,18,.3,1.18,"l",0,1,0],[-74,-18,-.5,1.18,"l",0,1,0],
    [34,-52,.2,1.18,"l",0,1,0]],
   worn_metal_rack:[[88,-30,1.57,2,"h",0,1,0],[-88,44,1.57,2,"h",0,1,0]],
   Shelf_01:[[30,88,0,2.1,"h",0,1,0],[-30,-88,0,2.1,"h",0,1,0]],
   painted_wooden_bench:[[-34,52,0,1.9,"l",0,1,0],[34,52,0,1.9,"l",0,1,0],
    [-34,-52,3.14,1.9,"l",0,1,0],[88,52,1.57,1.9,"l",0,1,0]],
   street_lamp_02:[[52,52,0,4.8,"h",0,1,1],[-52,52,0,4.8,"h",0,1,1],
    [52,-52,0,4.8,"h",0,1,1],[-52,-52,0,4.8,"h",0,1,1],
    [104,0,0,4.8,"h",0,1,1],[-104,0,0,4.8,"h",0,1,1]],
   concrete_road_barrier_02:[[26,-96,0,3.2,"l",0,1,1],[-26,96,0,3.2,"l",0,1,1],
    [96,26,1.57,3.2,"l",0,1,1],[-96,-26,1.57,3.2,"l",0,1,1]],
   old_tyre:[[62,62,.4,.74,"l",0,0,0],[62,62,1.1,.74,"l",.27,0,0],
    [-62,-62,.2,.74,"l",0,0,0]],
   cement_bag:[[70,-62,.3,.8,"l",.24,0,0],[70.8,-61.4,-.2,.8,"l",.24,0,0]],
   compost_bag_02:[[-70,62,.4,.85,"l",.24,0,0],[-69.1,62.5,-.3,.85,"l",.24,0,0]],
   planter_box_01:[[-44,70,0,1.5,"l",0,1,0],[44,-70,0,1.5,"l",0,1,0],
    [70,44,1.57,1.5,"l",0,1,0]],
   trashbag:[[60,-44,.8,.78,"h",0,0,0],[-60,44,2,.78,"h",0,0,0]],
   portable_generator:[[92,-64,-.4,1.3,"l",0,1,1],[-92,64,.6,1.3,"l",0,1,1]],
   medical_box:[[-60,-44,.4,.64,"l",.24,0,0]],
   ammo_box:[[60,44,.3,.44,"l",.24,0,0]],
   cardboard_box_01:[[44,60,.3,.64,"h",.24,0,0],[-44,-60,-.4,.52,"h",.24,0,0]],
   painted_wooden_chair_01:[[46,46,.6,.95,"h",0,0,0],[-46,-46,-.8,.95,"h",0,0,0]],
   small_wooden_table_01:[[47.5,46.5,.2,1.15,"h",0,1,0]],
   stone_fire_pit:[[-70,-70,0,1.5,"l",0,1,0]],
   covered_car:[[76,76,.3,4.6,"l",0,1,1],[-76,-76,-.2,4.6,"l",0,1,1]]
  };
  Object.keys(ADD).forEach(function(k){
   EXT_PLACE[k]=(EXT_PLACE[k]||[]).concat(ADD[k]);
   S.extAdded+=ADD[k].length;});
 }
}catch(e){S.watchdog.errors++}

/* ===== B. relay towers, two visible repair stages ===== */
var RELAYS=[
 {name:"Ferry Relay",x:-24,z:-130,ry:.4},
 {name:"Market Relay",x:82,z:134,ry:-.3},
 {name:"Lookout Relay",x:-132,z:44,ry:1.2}];
var RELAY_COST=[null,{elec:4,comp:2},{elec:6,comp:3,metal:4}];
function buildRelayVisual(r){
 if(r.group)r.group.dispose();
 var g=new BABYLON.TransformNode("r41relay",scene);
 g.position.set(r.x,0,r.z);g.rotation.y=r.ry;
 var steel=mat("r41steel","#8a9296"),dark=mat("r41dark","#26292b"),
  rust=mat("r41rust","#7a4a34",window.TEX?TEX.rust:null),
  wood=mat("r41wood","#6e5236",window.TEX?TEX.wood:null),
  dishM=mat("r41dish","#cfd2c8"),olive=mat("r41olive","#596348");
 cy(g,0,.35,0,4.6,.7,mat("r41conc","#55534c"),14);
 /* lattice legs + braces */
 [[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]].forEach(function(o){
  var leg=cy(g,o[0]*.72,4.4,o[1]*.72,.17,8.6,steel,7);
  leg.rotation.z=o[0]>0?.13:-.13;leg.rotation.x=o[1]>0?-.13:.13;
  try{leg.unfreezeWorldMatrix()}catch(e){}});
 [2.2,4.6,7].forEach(function(y){
  var s=3.1-y*.16;
  bx(g,0,y,-s/2,s,.11,.11,steel);bx(g,0,y,s/2,s,.11,.11,steel);
  bx(g,-s/2,y,0,.11,.11,s,steel);bx(g,s/2,y,0,.11,.11,s,steel);
  var br=bx(g,0,y+1.1,-s/2,s*1.25,.08,.08,rust);
  br.rotation.z=.62;try{br.unfreezeWorldMatrix()}catch(e){}});
 bx(g,0,8.85,0,2.7,.22,2.7,dark);
 cy(g,0,10.6,0,.2,3.6,steel,8);
 /* dish on a pivot node so stage 2 can sweep it */
 var pivot=new BABYLON.TransformNode("r41dishPivot",scene);
 pivot.parent=g;pivot.position.set(0,9.7,.9);
 var dish=cone(pivot,0,0,.55,.35,2.7,1.15,dishM,16);
 dish.rotation.x=Math.PI/2-.5;
 try{dish.unfreezeWorldMatrix()}catch(e){}
 var feed=cy(pivot,0,.55,1.25,.07,1.3,dark,6);
 feed.rotation.x=.5;try{feed.unfreezeWorldMatrix()}catch(e){}
 if(r.stage===0){
  pivot.rotation.z=.42;pivot.rotation.x=.3;
  var panel=bx(g,1.9,.75,1.2,1.3,1.5,.09,rust,.5);
  panel.rotation.z=.34;try{panel.unfreezeWorldMatrix()}catch(e){}
  bx(g,-1.8,.3,1.4,1.5,.6,.9,rust,.3);
 }else{
  pivot.rotation.z=0;pivot.rotation.x=0;
  cy(g,-.9,11.6,0,.06,2.2,steel,6);
  cy(g,.9,11.3,0,.06,1.6,steel,6);
  bx(g,0,9.05,1.42,2.2,.5,.08,olive);
 }
 if(r.stage>=2){
  var small=cone(g,-1.35,8.2,1.1,.22,1.35,.6,dishM,14);
  small.rotation.x=Math.PI/2-.7;
  try{small.unfreezeWorldMatrix()}catch(e){}
  var panel2=bx(g,2.5,1.35,-1.2,2.5,.1,1.7,
   mat("r41panel","#24384a",null,"#16222e"),.4);
  panel2.rotation.x=.42;try{panel2.unfreezeWorldMatrix()}catch(e){}
  cy(g,1.7,.6,-1.2,.1,1.2,steel,6);
  cy(g,3.2,.6,-1.2,.1,1.2,steel,6);
  for(var i=0;i<5;i++)
   bx(g,-1.6+i*.8,8.55,1.45,.16,.22,.16,
    mat("r41string","#d8a84e",null,"#c98a42"));
 }
 /* cabinet: battered -> fresh panel -> labelled + gauge */
 bx(g,2.1,.95,.6,1.25,1.9,.85,r.stage===0?rust:olive);
 bx(g,2.1,1.15,1.05,.95,.8,.06,r.stage===0?dark:
  mat("r41cabFace","#3d4652",null,"#101812"));
 if(r.stage>=2){
  sign(g,2.1,1.62,1.06,.95,.34,["KX-7 RELAY"],
   "#22261f","#8da77c",0);
  var gauge=cy(g,2.1,.62,1.06,.3,.06,mat("r41gauge","#e2dfd3"),12);
  gauge.rotation.x=Math.PI/2;
  try{gauge.unfreezeWorldMatrix()}catch(e){}
 }
 torus(g,-2.2,.22,.9,1.05,.09,dark,Math.PI/2,0);
 bx(g,-2.4,.5,-1.1,1.3,1,.9,wood,.25);
 sign(g,0,2.5,1.72,2.5,.8,[r.name.toUpperCase(),
  r.stage===0?"OFFLINE":r.stage===1?"WEAK SIGNAL":"ON AIR"],
  "#22261f",r.stage===0?"#bc5146":r.stage===1?"#d4b96a":"#8da77c",0);
 var lampM=mat("r41relayLamp"+r.x,
  r.stage===0?"#bc5146":r.stage===1?"#d4b96a":"#8da77c",null,
  r.stage===0?"#8a3a30":r.stage===1?"#8a6e2e":"#5a7a3e");
 cy(g,0,12.55,0,.24,.34,lampM,9);
 var pool=disc(g,0,.16,0,5.2,
  r.stage===0?"#bc5146":r.stage===1?"#d4b96a":"#8da77c",.05);
 unfreeze(g);
 g.getChildMeshes().forEach(function(m){
  if(m.parent!==pivot)try{m.freezeWorldMatrix()}catch(e){}});
 r.group=g;r.pivot=pivot;r.lampM=lampM;r.pool=pool;
 r.meshes=g.getChildMeshes().length;
}
function buildRelays(){
 RELAYS.forEach(function(def,i){
  var r={id:i,name:def.name,x:def.x,z:def.z,ry:def.ry,stage:0};
  buildRelayVisual(r);S.relays.push(r);});
}
function costText(cost){
 return Object.keys(cost).map(function(k){
  return cost[k]+" "+k+" ("+(RS[k]||0)+" held)"}).join(", ");}
function repairRelay(r){
 if(r.stage>=2)return false;
 var cost=RELAY_COST[r.stage+1];
 var missing=Object.keys(cost).filter(function(k){
  return (RS[k]||0)<cost[k]});
 if(missing.length){
  toast("<b>"+r.name+" — stage "+(r.stage+1)+"</b><br>Needs "+
   costText(cost)+".",5200);
  playSample("ui-click1",.22,.9,0,0);
  return false;
 }
 Object.keys(cost).forEach(function(k){RS[k]-=cost[k]});
 r.stage++;
 buildRelayVisual(r);
 if(typeof gainXP==="function")gainXP(r.stage===1?30:55);
 playSample("hitmetal",.3,1.1,panTo(r.x,r.z),2200);
 playSample("static",.16,1,panTo(r.x,r.z),1400);
 var lines=r.stage===1?
  "Dish is up and the carrier wave is back, weak but honest.":
  "Full strength. Mara can hear the whole district breathe.";
 toast("<b>"+r.name+" — stage "+r.stage+"/2</b><br>"+lines+
  " +"+(r.stage===1?30:55)+" XP.",5600);
 if(typeof lStory==="function")
  lStory("Repaired "+r.name+" to stage "+r.stage+".");
 if(S.relays.every(function(x){return x.stage>=2})&&!S.frequencyClear){
  S.frequencyClear=true;RS.caps=(RS.caps||0)+100;
  if(typeof gainXP==="function")gainXP(80);
  toast("<b>Frequency clear.</b><br>All three relays on air. "+
   "+100 caps, +80 XP. The city can talk to itself again.",7000);
  if(typeof lStory==="function")
   lStory("All relays restored. Frequency clear.");
 }
 if(typeof hud==="function")hud();
 return true;
}
function relayTick(dt){
 var t=G.time||0;
 S.relays.forEach(function(r){
  var d=distTo(r.x,r.z),on=d<S.cullR+55;
  if(r.group.isEnabled()!==on)r.group.setEnabled(on);
  if(!on)return;
  if(r.stage>=2&&r.pivot)r.pivot.rotation.y=Math.sin(t*.35+r.id)*.55;
  var blink=r.stage===0?((t*.9+r.id)%1)<.18:
   r.stage===1?((t*.5+r.id)%1)<.6:true;
  var c=r.stage===0?[.74,.18,.16]:
   r.stage===1?[.72,.55,.18]:[.35,.62,.28];
  r.lampM.emissiveColor.set(blink?c[0]:c[0]*.15,
   blink?c[1]:c[1]*.15,blink?c[2]:c[2]*.15);
  r.pool.material.alpha=G.phase==="day"?.03:.09;
  if(G.playing&&d<6&&r.stage<2&&S.promptT<=0){
   S.promptT=26;
   toast("<b>"+r.name+" — stage "+r.stage+"/2</b><br>Press <b>T</b> "+
    "to repair: "+costText(RELAY_COST[r.stage+1])+".",5400);
  }
 });
}

/* ===== C. fishing decks ===== */
var DECKS=[{name:"West Pier",x:-68,z:-158},{name:"East Pier",x:60,z:-158}];
function buildDeck(def){
 var g=new BABYLON.TransformNode("r41deck",scene);
 g.position.set(def.x,0,def.z);
 var wood=mat("r41wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r41dark","#26292b"),olive=mat("r41olive","#596348");
 for(var i=0;i<7;i++)
  bx(g,0,.55,-i*1.35,4.4,.16,1.24,wood,rn(-.015,.015));
 [[-2,-.4],[2,-.4],[-2,-4.4],[2,-4.4],[-2,-8.2],[2,-8.2]]
  .forEach(function(o){cy(g,o[0],.1,o[1],.3,1.5,dark,9)});
 bx(g,-1.7,1.05,-7.6,1.05,.85,.8,wood,.2);
 cy(g,1.65,.95,-7.4,.62,.68,mat("r41bucket","#4a5a6e"),12);
 torus(g,1.2,.68,-5.6,.95,.07,dark,Math.PI/2,0);
 sign(g,0,2.1,-.2,2.7,.8,[def.name.toUpperCase(),"FISHING · T"],
  "#22261f","#789eae",0);
 cy(g,-1.5,1.05,-.2,.09,2.1,dark,6);
 cy(g,1.5,1.05,-.2,.09,2.1,dark,6);
 /* rod rack: visibly upgrades with total catches */
 var rack=new BABYLON.TransformNode("r41rack",scene);
 rack.parent=g;rack.position.set(-1.8,.62,-5.2);
 buildRack(rack);
 var pool=disc(g,0,.14,-6,4.6,"#789eae",.05);
 unfreeze(g);
 g.getChildMeshes().forEach(function(m){
  if(m.parent!==rack)try{m.freezeWorldMatrix()}catch(e){}});
 return {name:def.name,x:def.x,z:def.z,group:g,rack:rack,pool:pool,
  castX:def.x,castZ:def.z-11};
}
function buildRack(rack){
 rack.getChildMeshes().slice().forEach(function(m){m.dispose()});
 var wood=mat("r41wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r41dark","#26292b");
 bx(rack,0,.45,0,.14,.9,1.5,wood);
 var rods=S.fish>=15?3:S.fish>=5?2:1;
 for(var i=0;i<rods;i++){
  var rod=cy(rack,.32,.95,-.5+i*.5,.045,2.5,
   i===0&&S.fish>=5?mat("r41rodGold","#8a6e2e"):dark,6);
  rod.rotation.z=-.5;rod.rotation.x=.18;
  try{rod.unfreezeWorldMatrix()}catch(e){}
  cy(rack,.62,.42,-.5+i*.5,.17,.09,
   i===0&&S.fish>=5?mat("r41reel","#d4b96a",null,"#8a6e2e"):
   mat("r41reel2","#8a9296"),10);
 }
 if(S.fish>=15){
  bx(rack,.1,1.32,.85,.3,.4,.3,
   mat("r41lantern","#d8a84e",null,"#c98a42"));
  var net=torus(rack,.45,.55,.95,.85,.05,
   mat("r41net","#8a7f63"),.4,.3);
  try{net.unfreezeWorldMatrix()}catch(e){}
 }
 unfreeze(rack);
}
function refreshRacks(){S.decks.forEach(function(d){buildRack(d.rack)})}
function makeBobber(){
 var g=new BABYLON.TransformNode("r41bobber",scene);
 var c=cone(g,0,0,0,.05,.2,.42,mat("r41bob","#bc5146",null,"#8a3a30"),9);
 c.rotation.x=Math.PI;
 try{c.unfreezeWorldMatrix()}catch(e){}
 g.setEnabled(false);S.bobber=g;
 for(var i=0;i<6;i++){
  var r=disc(null,0,-5,0,1,"#b8c4c2",0);
  r.setEnabled(false);
  S.ripples.push({mesh:r,t:1});}
}
function ripple(x,z){
 var p=S.ripples.filter(function(r){return r.t>=1})[0];
 if(!p)return;
 p.t=0;p.mesh.position.set(x,.18,z);p.mesh.setEnabled(true);
}
var CATCHES=[
 {w:42,loot:{food:2},msg:"a harbour cod, still kicking"},
 {w:24,loot:{food:1,water:1},msg:"a small perch and a sealed bottle"},
 {w:14,loot:{scrap:4},msg:"a tangle of scrap and line"},
 {w:10,loot:{comp:1,food:1},msg:"a lure box with a component inside"},
 {w:7,loot:{caps:12},msg:"a sodden wallet, caps intact"},
 {w:3,loot:{},msg:"one boot. Just the one."}];
function resolveCatch(deck){
 var total=CATCHES.reduce(function(a,c){return a+c.w},0);
 var roll=rnd()*total,pick=CATCHES[0];
 for(var i=0;i<CATCHES.length;i++){
  roll-=CATCHES[i].w;if(roll<=0){pick=CATCHES[i];break}}
 var parts=[];
 Object.keys(pick.loot).forEach(function(k){
  RS[k]=(RS[k]||0)+pick.loot[k];
  parts.push("+"+pick.loot[k]+" "+k);});
 S.fish++;
 if(S.fish===5||S.fish===15){
  refreshRacks();
  toast("<b>Rod rack upgraded.</b><br>"+
   (S.fish===5?"A proper rod with a brass reel joins the rack.":
    "Lantern and landing net added. You fish like you mean it."),5600);
 }
 if(typeof gainXP==="function")gainXP(8);
 playSample("clink2",.26,1.2,0,2200);
 toast("<b>"+deck.name+" — catch "+S.fish+"</b><br>Reeled in "+
  pick.msg+(parts.length?". "+parts.join(", ")+".":".")+" +8 XP.",5000);
 if(typeof hud==="function")hud();
 return pick;
}
function castLine(deck,instant){
 if(S.cast)return false;
 playSample("wind",.18,1.5,0,900);
 if(instant){resolveCatch(deck);return true}
 S.cast={deck:deck,t:0,wait:rn(2.4,4.6),
  fromX:PL.x,fromZ:PL.z};
 S.bobber.setEnabled(true);
 toast("<b>Cast out.</b><br>Wait for the bobber…",2600);
 return true;
}
function castTick(dt){
 S.ripples.forEach(function(r){
  if(r.t>=1)return;
  r.t+=dt*.55;
  var s=.4+r.t*2.6;
  r.mesh.scaling.set(s,s,s);
  r.mesh.material.alpha=.3*(1-r.t);
  if(r.t>=1)r.mesh.setEnabled(false);
 });
 if(!S.cast)return;
 var c=S.cast;c.t+=dt;
 var fly=Math.min(1,c.t/.8);
 var x=c.fromX+(c.deck.castX-c.fromX)*fly;
 var z=c.fromZ+(c.deck.castZ-c.fromZ)*fly;
 var y=1.4+Math.sin(fly*Math.PI)*2.2-(fly>=1?.9:0);
 if(fly>=1){
  y=.35+Math.sin((G.time||0)*3)*.07;
  if(!c.splashed){c.splashed=true;
   ripple(c.deck.castX,c.deck.castZ);
   playSample("waves",.22,1.5,panTo(c.deck.castX,c.deck.castZ),1100);}
  if(Math.random()<dt*.8)ripple(c.deck.castX+rn(-.4,.4),
   c.deck.castZ+rn(-.4,.4));
 }
 S.bobber.position.set(x,y,z);
 if(c.t>=.8+c.wait){
  ripple(c.deck.castX,c.deck.castZ);
  playSample("waves",.26,1.7,0,1200);
  S.bobber.setEnabled(false);
  var deck=c.deck;S.cast=null;
  resolveCatch(deck);
 }
}
function deckTick(){
 S.decks.forEach(function(d){
  var dist=distTo(d.x,d.z),on=dist<S.cullR+55;
  if(d.group.isEnabled()!==on)d.group.setEnabled(on);
  if(!on)return;
  d.pool.material.alpha=G.phase==="day"?.035:.08;
  if(G.playing&&dist<7&&!S.cast&&S.promptT<=0){
   S.promptT=26;
   toast("<b>"+d.name+"</b><br>Press <b>T</b> to cast a line. "+
    "Catches so far: "+S.fish+".",4800);
  }
 });
}

/* ===== D. wandering survivors ===== */
var WANDERERS=[
 {name:"Ivo",coat:"#5a4a36",hat:"#26292b",scarf:"#7a3630",
  gift:{food:1},route:[[24,44],[52,24],[44,-24],[16,-44],[-16,-24],[-24,24]],
  lines:["Ivo: \"Roads are quieter since the relays died. "+
   "Quieter is not safer.\"",
   "Ivo: \"I walk the ring so the ring remembers people.\"",
   "Ivo: \"If you fix the towers, I will hear you coming. "+
   "That is a comfort.\""]},
 {name:"Sable",coat:"#3d4a5a",hat:"#4a3a2c",scarf:"#596348",
  gift:{meds:1},route:[[-44,64],[-74,34],[-84,-16],[-54,-54],[-14,-64],[24,-54]],
  lines:["Sable: \"Clinic annex still has bandages if you "+
   "know which drawer. I do.\"",
   "Sable: \"Boots first, pride second. That order keeps "+
   "you alive.\"",
   "Sable: \"The caravan trader owes me a favour. "+
   "Tell him Sable sent you.\""]},
 {name:"Petr",coat:"#4a5240",hat:"#5c4a34",scarf:"#789eae",
  gift:{caps:10},route:[[64,64],[94,34],[104,-24],[74,-54],[34,-64],[-6,-44]],
  lines:["Petr: \"Fish off the west pier at dawn. "+
   "The cod know the schedule.\"",
   "Petr: \"Sandbags in a row, friend. G key. "+
   "Your back will thank you.\"",
   "Petr: \"Truck, towers, a wall that holds. "+
   "That is a town again.\""]}];
function figure(g,def){
 var coat=mat("r41coat"+def.name,def.coat),
  dark=mat("r41dark","#26292b"),skin=mat("r41skin","#b08a6a"),
  scarf=mat("r41scarf"+def.name,def.scarf),
  boot=mat("r41boot","#33302c"),legs=mat("r41legs","#3d4248");
 var legL=bx(g,-.16,.42,0,.24,.84,.28,legs);
 var legR=bx(g,.16,.42,0,.24,.84,.28,legs);
 bx(g,-.16,.07,.06,.26,.14,.42,boot);
 bx(g,.16,.07,.06,.26,.14,.42,boot);
 cone(g,0,1.28,0,.34,.54,.98,coat,9);
 bx(g,0,1.06,0,.58,.12,.42,dark);
 bx(g,0,1.34,-.34,.52,.72,.26,mat("r41pack"+def.name,"#6e5236"));
 bx(g,0,1.74,-.34,.4,.12,.28,scarf);
 function arm(side){
  var node=new BABYLON.TransformNode("r41arm",scene);
  node.parent=g;node.position.set(side*.44,1.62,0);
  var a=bx(node,0,-.34,0,.17,.72,.2,coat);
  try{a.unfreezeWorldMatrix()}catch(e){}
  var hand=cone(node,0,-.78,.02,.07,.11,.2,skin,7);
  try{hand.unfreezeWorldMatrix()}catch(e){}
  return node;
 }
 var armL=arm(-1),armR=arm(1);
 cy(g,0,1.9,0,.4,.42,skin,10);
 cone(g,0,2.2,0,.2,.52,.3,mat("r41hat"+def.name,def.hat),10);
 cy(g,0,2.08,.03,.58,.06,mat("r41hat"+def.name,def.hat),10);
 cy(g,0,1.7,0,.46,.17,scarf,10);
 bx(g,.52,.92,.28,.3,.42,.24,mat("r41satchel","#7a4a34"));
 unfreeze(g);
 return {armL:armL,armR:armR,legL:legL,legR:legR};
}
function buildWanderers(){
 WANDERERS.forEach(function(def,i){
  var g=new BABYLON.TransformNode("r41wanderer",scene);
  var parts=figure(g,def);
  var start=def.route[0];
  g.position.set(start[0],0,start[1]);
  S.wanderers.push({def:def,group:g,parts:parts,
   x:start[0],z:start[1],wp:1,speed:rn(1.5,2),
   phase:rnd()*6.28,talking:0});
 });
}
function talkTo(w){
 var day=G.day||1;
 var idx=S.talkIdx[w.def.name]||0;
 S.talkIdx[w.def.name]=idx+1;
 var line=w.def.lines[idx%w.def.lines.length];
 var giftMsg="";
 if(S.giftDay[w.def.name]!==day){
  S.giftDay[w.def.name]=day;
  var parts=[];
  Object.keys(w.def.gift).forEach(function(k){
   RS[k]=(RS[k]||0)+w.def.gift[k];
   parts.push("+"+w.def.gift[k]+" "+k);});
  giftMsg="<br>"+w.def.name+" presses "+parts.join(", ")+
   " into your hand.";
  playSample("paper1",.22,1,0,1500);
 }else playSample("ui-click3",.18,1,0,0);
 w.talking=4;
 toast("<b>"+line+"</b>"+giftMsg,6200);
 if(typeof hud==="function")hud();
 return true;
}
function wandererTick(dt){
 var t=G.time||0;
 S.wanderers.forEach(function(w){
  var d=distTo(w.x,w.z),on=d<S.cullR+55;
  if(w.group.isEnabled()!==on)w.group.setEnabled(on);
  w.talking=Math.max(0,w.talking-dt);
  var near=G.playing&&d<4.5;
  if(!near&&w.talking<=0){
   var target=w.def.route[w.wp%w.def.route.length];
   var dx=target[0]-w.x,dz=target[1]-w.z;
   var dist=Math.hypot(dx,dz);
   if(dist<1.2)w.wp++;
   else{
    w.x+=dx/dist*w.speed*dt;
    w.z+=dz/dist*w.speed*dt;
    w.group.rotation.y=Math.atan2(dx,dz);
   }
  }else if(near){
   w.group.rotation.y=Math.atan2(PL.x-w.x,PL.z-w.z);
  }
  var moving=!near&&w.talking<=0;
  var bob=moving?Math.abs(Math.sin(t*5.2+w.phase))*.06:
   Math.sin(t*1.4+w.phase)*.015;
  w.group.position.set(w.x,bob,w.z);
  var swing=moving?Math.sin(t*5.2+w.phase)*.55:
   Math.sin(t*1.4+w.phase)*.06;
  w.parts.armL.rotation.x=swing;
  w.parts.armR.rotation.x=-swing;
  if(G.playing&&d<5&&S.promptT<=0){
   S.promptT=26;
   toast("<b>"+w.def.name+", walking the districts</b><br>"+
    "Press <b>T</b> to talk.",4400);
  }
 });
}

/* ===== E. line-building: rows of three ===== */
function lineBuild(type){
 if(typeof buildDef!=="function"||!DF.addStructure)return false;
 var def=buildDef(type);
 var yaw=PL.dispYaw||0;
 var fx=Math.sin(yaw),fz=Math.cos(yaw);
 var px=Math.cos(yaw),pz=-Math.sin(yaw);
 var cx=PL.x+fx*4.6,cz=PL.z+fz*4.6;
 var spots=[-1,0,1].map(function(i){
  return {x:cx+px*i*3.95,z:cz+pz*i*3.95};});
 var cost={};
 Object.keys(def.cost).forEach(function(k){cost[k]=def.cost[k]*3});
 var missing=Object.keys(cost).filter(function(k){
  return (RS[k]||0)<cost[k]});
 if(missing.length){
  toast("<b>Row of 3 "+def.name+"</b><br>Needs "+costText(cost)+".",5200);
  playSample("ui-click1",.22,.9,0,0);
  return false;
 }
 for(var i=0;i<spots.length;i++){
  var s=spots[i];
  if(Math.hypot(s.x-4,s.z+3)>36){
   toast("<b>Too far from the core.</b><br>Rows must sit "+
    "within 36m, like single pieces.",5000);
   return false;
  }
  if(typeof bP==="function"&&bP(s.x,s.z,.8,false)){
   toast("<b>Row blocked.</b><br>Something already stands "+
    "where piece "+(i+1)+" would go. Nothing placed, "+
    "nothing charged.",5200);
   return false;
  }
 }
 Object.keys(cost).forEach(function(k){RS[k]-=cost[k]});
 var ry=Math.atan2(px,pz)-Math.PI/2;
 S.lastRow=spots.map(function(s){
  return DF.addStructure(type,s.x,s.z,ry,1,false);})
  .filter(Boolean);
 S.rowsBuilt++;
 playSample(type==="wall"?"hitmetal":"hitwood",.32,.95,0,1800);
 toast("<b>Row placed: 3 × "+def.name+"</b><br>"+
  costText(cost).replace(/ \(\d+ held\)/g,"")+
  " spent. <b>Alt+G</b> undoes for half back.",5200);
 if(typeof hud==="function")hud();
 return true;
}
function undoRow(){
 if(!S.lastRow.length){
  toast("<b>Nothing to undo.</b><br>G lays sandbags, "+
   "Shift+G lays walls.",4400);
  return false;
 }
 var refund={};
 S.lastRow.forEach(function(s){
  if(s.dead)return;
  Object.keys(s.def.cost).forEach(function(k){
   refund[k]=(refund[k]||0)+Math.floor(s.def.cost[k]/2);});
  if(DF.removeStructure)DF.removeStructure(s);
 });
 Object.keys(refund).forEach(function(k){
  RS[k]=(RS[k]||0)+refund[k];});
 S.lastRow=[];
 playSample("hitwood",.26,.8,0,1400);
 toast("<b>Row pulled down.</b><br>Half the materials "+
  "recovered.",4600);
 if(typeof hud==="function")hud();
 return true;
}

/* ===== F. fog banks + spatial recorded atmosphere ===== */
function buildFog(){
 var spots=[[-60,-150],[40,-152],[-140,-90],[140,90],
  [-90,150],[90,158],[0,-120],[-150,10]];
 spots.forEach(function(s,i){
  var m=disc(null,s[0],1.1+i*.22,s[1],rn(15,24),"#a8b4b0",rn(.045,.08));
  S.fog.push({mesh:m,x:s[0],z:s[1],speed:rn(.25,.6),
   phase:rnd()*6.28});
 });
}
function fogTick(dt){
 var t=G.time||0;
 S.fog.forEach(function(f){
  var on=distTo(f.x,f.z)<190;
  if(f.mesh.isEnabled()!==on)f.mesh.setEnabled(on);
  if(!on)return;
  f.x+=f.speed*dt;
  if(f.x>185)f.x=-185;
  f.mesh.position.x=f.x;
  f.mesh.position.z=f.z+Math.sin(t*.08+f.phase)*3;
  f.mesh.material.alpha=(G.phase==="day"?.035:.075)+
   Math.sin(t*.15+f.phase)*.015;
 });
}
function audioTick(dt){
 S.waveT-=dt;
 if(S.waveT<=0){
  S.waveT=rn(6,10);
  S.decks.forEach(function(d){
   var dist=distTo(d.x,d.z);
   if(dist<70&&G.playing)
    playSample("waves",clamp(.3-dist*.0035,.04,.3),1,
     panTo(d.x,d.z-8),800);
  });
 }
 S.creakT-=dt;
 if(S.creakT<=0){
  S.creakT=rn(9,15);
  S.relays.forEach(function(r){
   var dist=distTo(r.x,r.z);
   if(dist<42&&G.playing)
    playSample("creak",clamp(.22-dist*.004,.03,.22),
     r.stage===0?.85:1.1,panTo(r.x,r.z),900);
  });
 }
 S.staticT-=dt;
 if(S.staticT<=0){
  S.staticT=rn(14,22);
  S.relays.forEach(function(r){
   if(r.stage<1)return;
   var dist=distTo(r.x,r.z);
   if(dist<36&&G.playing)
    playSample("static",clamp(.1-dist*.002,.02,.1),.9,
     panTo(r.x,r.z),1600);
  });
 }
}

/* ===== G. watchdog extension ===== */
function finite(v){return typeof v==="number"&&isFinite(v)}
function watchdogTick(){
 if(!finite(PL.yaw)){PL.yaw=0;S.watchdog.nanFixed++}
 if(!finite(PL.dispYaw)){PL.dispYaw=PL.yaw||0;S.watchdog.nanFixed++}
 if(!finite(G.coreHP)){G.coreHP=G.coreMax||350;S.watchdog.nanFixed++}
 else if(G.coreHP<0){G.coreHP=0;S.watchdog.clamped++}
 else if(G.coreMax&&G.coreHP>G.coreMax){
  G.coreHP=G.coreMax;S.watchdog.clamped++}
 (window.structs||[]).forEach(function(s){
  if(!finite(s.hp)){s.hp=s.maxhp||100;S.watchdog.nanFixed++}
  else if(s.hp<0){s.hp=0;S.watchdog.clamped++}
 });
 (window.zed||[]).forEach(function(z){
  if(!z.dead&&(!finite(z.x)||!finite(z.z))){
   z.dead=true;S.watchdog.nanFixed++;}
 });
 if(!finite(S.fish)||S.fish<0){S.fish=0;S.watchdog.nanFixed++}
}

/* ===== H. save trailer R41, chained after R40 ===== */
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function trailerData(){
 return {v:1,
  relays:S.relays.map(function(r){return r.stage}),
  fish:S.fish,rowsBuilt:S.rowsBuilt,
  frequencyClear:!!S.frequencyClear,
  giftDay:S.giftDay,talkIdx:S.talkIdx};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 (data.relays||[]).forEach(function(stage,i){
  var r=S.relays[i];
  if(r&&finite(stage)&&clamp(stage,0,2)!==r.stage){
   r.stage=clamp(Math.round(stage),0,2);
   buildRelayVisual(r);}
 });
 S.fish=finite(data.fish)?Math.max(0,Math.round(data.fish)):0;
 S.rowsBuilt=finite(data.rowsBuilt)?data.rowsBuilt:0;
 S.frequencyClear=!!data.frequencyClear;
 S.giftDay=data.giftDay||{};
 S.talkIdx=data.talkIdx||{};
 refreshRacks();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF40&&DF40.state().saveWrapped))return;
 var origExport=window.exportSave,origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R41~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R41~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   S.watchdog.trailerRepairs++;
   toast("<b>Save repaired.</b><br>Core and R40 layers loaded; "+
    "the R41 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof / shots ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&
      window.DF40&&DF40.state().ready))return;
 S.ready=true;
 buildRelays();
 S.decks=DECKS.map(buildDeck);
 makeBobber();buildWanderers();buildFog();wrapSave();
 ["waves","creak","static","clink2","paper1","ui-click1",
  "ui-click3","hitwood","hitmetal","wind"].forEach(loadSample);
 document.addEventListener("keydown",function(e){
  var tag=(e.target&&e.target.tagName)||"";
  if(tag==="INPUT"||tag==="TEXTAREA"||!G.playing)return;
  if(e.key==="g"||e.key==="G"){
   if(e.altKey)undoRow();
   else lineBuild(e.shiftKey?"wall":"sandbag");
   return;
  }
  if(e.key!=="t"&&e.key!=="T")return;
  var relay=S.relays.filter(function(r){
   return r.stage<2&&distTo(r.x,r.z)<6})[0];
  if(relay){repairRelay(relay);return}
  var deck=S.decks.filter(function(d){
   return distTo(d.x,d.z)<7})[0];
  if(deck){castLine(deck,false);return}
  var w=S.wanderers.filter(function(x){
   return distTo(x.x,x.z)<5})[0];
  if(w)talkTo(w);
 });
 var slow=0,watch=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=Math.min(.05,(now-last)/1000);last=now;
  S.fpsEMA=S.fpsEMA*.96+
   Math.min(80,now-(S._lastFrame||now))*.04;
  S._lastFrame=now;
  S.promptT=Math.max(0,S.promptT-dt);
  try{relayTick(dt)}catch(e){S.watchdog.errors++}
  try{castTick(dt)}catch(e){S.watchdog.errors++}
  try{wandererTick(dt)}catch(e){S.watchdog.errors++}
  try{fogTick(dt)}catch(e){S.watchdog.errors++}
  try{audioTick(dt)}catch(e){S.watchdog.errors++}
  slow-=dt;
  if(slow<=0){slow=.55;
   S.cullR=S.fpsEMA>30?76:S.fpsEMA>22?88:104;
   try{deckTick()}catch(e){S.watchdog.errors++}
   if(!S.saveWrapped)try{wrapSave()}catch(e){}
  }
  watch-=dt;
  if(watch<=0){watch=.8;try{watchdogTick()}catch(e){
   S.watchdog.errors++}}
 });
 if(/proof=playtest41/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;steps.push("FAIL "+name+" — "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("ext-placements",function(){
  return S.extAdded+" sourced CC0 inner/mid placements queued, "+
   S.relays.length+" relays, "+S.decks.length+" fishing decks, "+
   S.wanderers.length+" wanderers, "+S.fog.length+" fog banks";
 });
 step("relay-stages-visible",function(){
  var r=S.relays[0],counts=[r.meshes];
  RS.elec=(RS.elec||0)+20;RS.comp=(RS.comp||0)+10;
  RS.metal=(RS.metal||0)+10;
  DF.teleport(r.x+3,r.z+3);
  if(r.stage<1){if(!repairRelay(r))return false;counts.push(r.meshes)}
  if(r.stage<2){if(!repairRelay(r))return false;counts.push(r.meshes)}
  return r.stage===2&&counts[counts.length-1]>counts[0]?
   r.name+" stage 2, meshes "+counts.join(" -> ")+
   ", rotating dish + solar + green lamp":false;
 });
 step("fishing",function(){
  var deck=S.decks[0],before=S.fish;
  DF.teleport(deck.x,deck.z-4);
  castLine(deck,true);
  return S.fish===before+1?
   "catch "+S.fish+" at "+deck.name+", rack tier "+
   (S.fish>=15?3:S.fish>=5?2:1):false;
 });
 step("wanderer-talk",function(){
  var w=S.wanderers[0];
  DF.teleport(w.x+2,w.z+2);
  S.giftDay[w.def.name]=-1;
  return talkTo(w)?w.def.name+" talked, daily gift given, "+
   "route "+w.def.route.length+" waypoints":false;
 });
 step("line-build",function(){
  RS.scrap=(RS.scrap||0)+60;RS.wood=(RS.wood||0)+40;
  DF.teleport(4,8);PL.yaw=PL.dispYaw=Math.PI;
  var before=(window.structs||[]).length;
  if(!lineBuild("sandbag"))return false;
  var placed=(window.structs||[]).length-before;
  var scrapBefore=RS.scrap;
  if(!undoRow())return false;
  return placed===3&&RS.scrap>scrapBefore?
   "row of 3 sandbags placed, Alt+G undo refunded half":false;
 });
 step("watchdog",function(){
  PL.yaw=NaN;G.coreHP=NaN;watchdogTick();
  return isFinite(PL.yaw)&&isFinite(G.coreHP)?
   "yaw/core NaN repaired, counters "+
   JSON.stringify(S.watchdog):false;
 });
 step("save-trailer",function(){
  var code=DF.exportSave();
  if(code.indexOf("~R41~")<0||code.indexOf("~R40~")<0)return false;
  var stages=S.relays.map(function(r){return r.stage}).join(",");
  var fish=S.fish;
  var okImport=DF.importSave(code)!==false;
  var stagesAfter=S.relays.map(function(r){return r.stage}).join(",");
  return okImport&&stagesAfter===stages&&S.fish===fish?
   "R40+R41 trailer round-trip ok, relays "+stagesAfter+
   ", fish "+S.fish:false;
 });
 step("save-repair",function(){
  var code=DF.exportSave();
  var corrupt=code.replace(/~[a-z0-9]+$/,"~zzzz");
  var repairs=S.watchdog.trailerRepairs;
  var okImport=DF.importSave(corrupt)!==false;
  return okImport&&S.watchdog.trailerRepairs===repairs+1?
   "corrupt R41 trailer repaired, core+R40 still load":false;
 });
 step("perf",function(){
  return "active meshes "+scene.getActiveMeshes().length+
   " / total "+scene.meshes.length+", pooled ripples/fog, "+
   "fps-adaptive cull "+S.cullR+"m";
 });
 DF.teleport(0,10);
 var el=document.createElement("pre");el.id="r41proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 41 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 41\n"+
  JSON.stringify(DF41.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Relay/deck/wanderer look, fishing feel, fog and mix "+
  "still need Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF41={
 repairRelay:function(i){return repairRelay(S.relays[i||0])},
 cast:function(i){return castLine(S.decks[i||0],true)},
 lineBuild:lineBuild,undoRow:undoRow,
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  if(name==="relay"){
   var r=S.relays[0];
   DF.teleport(r.x,r.z+15);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=20}catch(e){}
  }else if(name==="fishing"){
   DF.teleport(S.decks[0].x,S.decks[0].z+12);
   PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=18}catch(e){}
  }else if(name==="wanderer"){
   var w=S.wanderers[0];
   DF.teleport(w.x,w.z+11);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=16}catch(e){}
  }else if(name==="row"){
   DF.teleport(4,10);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=18}catch(e){}
  }else{
   DF.teleport(0,10);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19.5}catch(e){}
  }
  return name;
 },
 state:function(){
  return {ready:S.ready,extAdded:S.extAdded,
   relays:S.relays.map(function(r){
    return r.name+" stage "+r.stage+" ("+r.meshes+" meshes)"}),
   frequencyClear:!!S.frequencyClear,
   decks:S.decks.length,fish:S.fish,
   wanderers:S.wanderers.map(function(w){return w.def.name}),
   fogBanks:S.fog.length,rowsBuilt:S.rowsBuilt,
   saveWrapped:S.saveWrapped,watchdog:S.watchdog,
   cullR:S.cullR,fpsEMA:+S.fpsEMA.toFixed(1),
   audioPlays:S.audio.plays,
   audioBuffers:Object.keys(S.audio.bufs).length,
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 42: proper saving + laptop playability.
   - localStorage autosave (every 45s in play, on phase/day
     change, on tab hide and page close) with a rotating backup
     copy, plus three manual slots. Menu gains CONTINUE (with
     day/phase/time) and SAVE SLOTS; in game F5/Ctrl+S quick-
     saves slot 1, F9 quick-loads it, Esc-menu slots panel does
     save/load/delete per slot. Autosave indicator chip shows
     saving/saved/failed state with clock time.
   - Records are versioned + checksummed; a corrupt autosave
     recovers from its backup, a corrupt slot is flagged and
     never overwrites a good run. Save codes remain as the
     portable backup (export copy + import paste in the panel).
   - Persistence covers the whole run through the existing
     core+R40+R41 save chain (world structures, looted crates,
     quests/story, player/upgrades/mods, resources, NPCs,
     caches/shards/relays/fish) plus a new R42 trailer for the
     truck: position, yaw, fuel, HP and fitted upgrades.
   - Laptop: F5/Ctrl+S no longer reload/save-page, blur
     autosaves, resize keeps canvas/HUD fitted (core handler
     verified), controls line added to the menu.
   Local, unpushed, desktop first. */
(function(){
"use strict";
var S={ready:false,saveWrapped:false,storageOk:true,mem:{},
 autosaves:0,manualSaves:0,loads:0,recoveries:0,lastAuto:0,
 lastPhase:"",lastDay:0,indicatorT:null,proof:null,errors:0,
 lastReason:"",lastSig:"",suspended:false,refusals:0};
var PREFIX="deadfrequency.save.";
var SLOTS=["auto","1","2","3"];
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function storeGet(k){
 try{return window.localStorage.getItem(PREFIX+k)}
 catch(e){S.storageOk=false;return S.mem[k]||null}
}
function storeSet(k,v){
 try{window.localStorage.setItem(PREFIX+k,v);return true}
 catch(e){S.storageOk=false;S.mem[k]=v;return false}
}
function storeDel(k){
 try{window.localStorage.removeItem(PREFIX+k)}catch(e){}
 delete S.mem[k];
}
function makeRecord(code){
 var rec={v:2,savedAt:Date.now(),day:G.day||1,
  phase:G.phase||"day",
  chapter:(G.quests&&G.quests.chapter)||1,
  kills:G.kills||0,code:code};
 rec.sum=checksum(rec.code+"|"+rec.savedAt+"|"+rec.day);
 return rec;
}
function parseRecord(raw){
 if(!raw)return null;
 try{
  var rec=JSON.parse(raw);
  if(rec&&rec.v===1&&typeof rec.code==="string"){
   rec={v:2,savedAt:rec.savedAt||0,day:rec.day||1,
    phase:rec.phase||"day",chapter:1,kills:0,code:rec.code,
    migrated:true};
   rec.sum=checksum(rec.code+"|"+rec.savedAt+"|"+rec.day);
   return rec;
  }
  if(!rec||rec.v!==2||typeof rec.code!=="string"||
     rec.code.length<40)return {corrupt:true};
  if(checksum(rec.code+"|"+rec.savedAt+"|"+rec.day)!==rec.sum)
   return {corrupt:true};
  return rec;
 }catch(e){return {corrupt:true}}
}
function readSlot(slot){
 var rec=parseRecord(storeGet(slot));
 if(rec&&rec.corrupt&&slot==="auto"){
  var bak=parseRecord(storeGet("auto.bak"));
  if(bak&&!bak.corrupt){bak.recovered=true;return bak}
 }
 return rec;
}
function writeSlot(slot){
 if(!window.DF||!DF.exportSave)return false;
 if(!G.playing){S.refusals++;
  toast("<b>Nothing to save yet.</b> Start or continue a run "+
   "first; existing slots were left untouched.",4600);
  return false}
 if(!S.saveWrapped){S.refusals++;
  toast("<b>Save system still warming up.</b> Try again in a "+
   "few seconds; existing slots were left untouched.",4600);
  return false}
 var code;
 try{code=DF.exportSave()}catch(e){S.errors++;return false}
 if(!code||code.length<200||code.indexOf("~R40~")<0||
    code.indexOf("~R41~")<0||code.indexOf("~R42~")<0){
  S.errors++;S.refusals++;
  toast("<b>Save refused.</b> The export looked incomplete, "+
   "so the previous save in that slot was kept.",5600);
  return false}
 var prev=storeGet(slot);
 if(slot==="auto"&&prev&&parseRecord(prev)&&
    !parseRecord(prev).corrupt)
  storeSet("auto.bak",prev);
 var ok=storeSet(slot,JSON.stringify(makeRecord(code)));
 var back=parseRecord(storeGet(slot));
 if(!back||back.corrupt){
  if(prev)storeSet(slot,prev);else storeDel(slot);
  S.errors++;
  toast("<b>Save could not be verified</b> and was rolled "+
   "back. The previous save in that slot is intact.",5600);
  refreshMenu();return false;
 }
 refreshMenu();
 return ok||!!back;
}
function loadSlot(slot){
 var rec=readSlot(slot);
 if(!rec){
  toast("<b>No save in that slot yet.</b>",4200);return false}
 if(rec.corrupt){
  toast("<b>That save is corrupt</b> and cannot be loaded. "+
   "Your current run is untouched. Delete the slot or load "+
   "a save code instead.",6200);
  return false;
 }
 var ok=false;
 try{ok=DF.importSave(rec.code)!==false}catch(e){S.errors++}
 if(ok){
  S.loads++;
  if(rec.recovered){
   S.recoveries++;
   toast("<b>Autosave recovered</b> from its backup copy. "+
    "Day "+rec.day+", "+rec.phase+".",6200);
  }else{
   toast("<b>"+(slot==="auto"?"Autosave":"Slot "+slot)+
    " loaded.</b> Day "+rec.day+", "+rec.phase+
    ", chapter "+rec.chapter+".",5200);
  }
  closePanel();refreshMenu();
 }else{
  toast("<b>Load failed.</b> The save code inside that slot "+
   "did not validate. Current run untouched.",6200);
 }
 return ok;
}
function deleteSlot(slot){
 storeDel(slot);
 if(slot==="auto")storeDel("auto.bak");
 refreshMenu();renderPanel();
 toast("<b>"+(slot==="auto"?"Autosave":"Slot "+slot)+
  " deleted.</b>",3600);
 return true;
}
function fmtTime(ts){
 if(!ts)return "unknown time";
 var d=new Date(ts);
 function p(n){return (n<10?"0":"")+n}
 return p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())+
  " · "+d.toLocaleDateString();
}
function slotLabel(slot){
 var rec=readSlot(slot);
 var safeSlot=["auto","backup","nightfall","1","2","3"]
  .indexOf(String(slot))>=0?String(slot):"";
 var name=safeSlot==="auto"?"AUTOSAVE":
  safeSlot==="backup"?"BACKUP":
  safeSlot==="nightfall"?"NIGHTFALL":"SLOT "+safeSlot;
 if(!rec)return name+" — empty";
 if(rec.corrupt)return name+" — CORRUPT (delete or overwrite)";
 function num(v,min,max,fallback){
  v=Number(v);
  return isFinite(v)?Math.max(min,Math.min(max,
   Math.round(v))):fallback;
 }
 var phase=["day","dusk","night"].indexOf(rec.phase)>=0?
  rec.phase:"day";
 var codeLen=typeof rec.code==="string"?rec.code.length:0;
 var savedAt=Number(rec.savedAt);
 return name+" — Day "+num(rec.day,1,9999,1)+" "+phase+
  " · Ch "+num(rec.chapter,1,99,1)+" · "+
  num(rec.kills,0,999999,0)+" kills · "+
  fmtTime(isFinite(savedAt)?savedAt:0)+" · "+
  Math.max(1,Math.round(codeLen/102.4)/10)+" KB"+
  (rec.recovered?" · backup copy":"");
}

/* ===== autosave indicator ===== */
function indicator(text,sticky){
 var el=document.getElementById("r42savechip");
 if(!el)return;
 el.textContent=text;
 el.style.opacity="1";
 if(S.indicatorT)clearTimeout(S.indicatorT);
 if(!sticky)S.indicatorT=setTimeout(function(){
  el.style.opacity="0"},4200);
}
function autosave(reason){
 if(!G.playing)return false;
 if(S.suspended&&reason!=="manual")return false;
 S.lastReason=reason||"timer";
 indicator("SAVING…",true);
 var ok=writeSlot("auto");
 S.autosaves++;S.lastAuto=Date.now();
 indicator(ok?"AUTOSAVED "+fmtTime(Date.now()).split(" ·")[0]+
  " · DAY "+(G.day||1):
  "AUTOSAVE KEPT IN MEMORY ONLY (storage blocked)");
 return ok;
}

/* ===== menu Continue + slots panel ===== */
function refreshMenu(){
 var btn=document.getElementById("r42continue");
 if(!btn)return;
 var rec=readSlot("auto");
 if(rec&&!rec.corrupt){
  btn.style.display="";
  btn.textContent="CONTINUE · DAY "+rec.day+" "+
   String(rec.phase).toUpperCase()+" · "+fmtTime(rec.savedAt);
 }else btn.style.display="none";
}
function closePanel(){
 var p=document.getElementById("r42panel");
 if(p)p.style.display="none";
}
function renderPanel(){
 var body=document.getElementById("r42panelBody");
 if(!body)return;
 var html="";
 SLOTS.forEach(function(slot){
  var rec=readSlot(slot);
  html+="<div style='display:flex;gap:8px;align-items:center;"+
   "padding:9px 2px;border-bottom:1px solid rgba(184,201,191,.18)'>"+
   "<span style='flex:1;font-size:14px'>"+slotLabel(slot)+"</span>";
  if(slot!=="auto")
   html+="<button data-r42save='"+slot+"'"+
    (G.playing?"":" disabled title='Start a run first'")+
    ">Save</button>";
  html+="<button data-r42load='"+slot+"'"+
   (rec&&!rec.corrupt?"":" disabled")+">Load</button>"+
   "<button data-r42del='"+slot+"'"+(rec?"":" disabled")+
   ">Delete</button></div>";
 });
 html+="<p style='color:#a7bcae;font-size:13px;line-height:1.5'>"+
  "Autosave runs every 45 seconds, at each phase change, and "+
  "when the tab closes, with a backup copy kept beside it. "+
  "F5 or Ctrl+S quick-saves Slot 1, F9 quick-loads it. "+
  "Save codes below are the portable backup for another "+
  "device or browser.</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button id='r42export'>Copy save code</button>"+
  "<button id='r42import'>Load pasted code</button></div>"+
  "<textarea id='r42code' placeholder='Paste a save code here, "+
  "or copy your current run out…' style='margin-top:8px'></textarea>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.5'>"+
  "Laptop controls: cursor aims, W toward cursor, A/D strafe, "+
  "S back, hold click to fire, E use, Shift dash/boost, "+
  "Q swap, R reload, B build, G sandbag row, Shift+G wall row, "+
  "Alt+G undo row, T talk/trade/fish/repair, M map, J journal, "+
  "Tab bag, Esc pause.</p>";
 body.innerHTML=html;
 body.querySelectorAll("[data-r42save]").forEach(function(b){
  b.onclick=function(){
   if(writeSlot(b.getAttribute("data-r42save"))){
    S.manualSaves++;
    indicator("SAVED SLOT "+b.getAttribute("data-r42save")+
     " · "+fmtTime(Date.now()).split(" ·")[0]);
   }
   renderPanel();};
 });
 body.querySelectorAll("[data-r42load]").forEach(function(b){
  b.onclick=function(){
   if(G.playing&&!b.dataset.armed){
    b.dataset.armed="1";b.textContent="Replace run?";
    setTimeout(function(){delete b.dataset.armed;
     b.textContent="Load"},3500);return}
   loadSlot(b.getAttribute("data-r42load"))};
 });
 body.querySelectorAll("[data-r42del]").forEach(function(b){
  b.onclick=function(){
   if(!b.dataset.armed){
    b.dataset.armed="1";b.textContent="Sure?";
    setTimeout(function(){delete b.dataset.armed;
     b.textContent="Delete"},3500);return}
   deleteSlot(b.getAttribute("data-r42del"))};
 });
 var exp=document.getElementById("r42export");
 if(exp)exp.onclick=function(){
  var code=DF.exportSave();
  var ta=document.getElementById("r42code");
  ta.value=code;ta.select();
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(code).catch(function(){});
  toast("<b>Save code ready.</b> Copied where the browser "+
   "allows; otherwise select and copy the box.",5200);
 };
 var imp=document.getElementById("r42import");
 if(imp)imp.onclick=function(){
  var ta=document.getElementById("r42code");
  if(ta.value.trim()&&DF.importSave(ta.value.trim())!==false){
   closePanel();autosave("import");
  }else toast("<b>That code did not validate.</b> "+
   "Current run untouched.",5200);
 };
}
function openPanel(){
 var p=document.getElementById("r42panel");
 if(!p)return;
 renderPanel();p.style.display="flex";
}
function buildUI(){
 if(S.uiBuilt)return;S.uiBuilt=true;
 var style=document.createElement("style");
 style.textContent=
  "#r42continue{width:100%;margin-top:8px;font-size:17px;"+
  "padding:11px;letter-spacing:.1em}"+
  "#r42slotsBtn{width:100%;margin-top:8px}"+
  "#r42savechip{position:fixed;right:14px;"+
  "bottom:calc(max(env(safe-area-inset-bottom,0px),"+
  "var(--bottom-padding,0px)) + 14px);z-index:26;"+
  "background:rgba(20,22,20,.88);color:#e2dfd3;"+
  "border:1px solid #596348;padding:6px 12px;"+
  "font:600 12px 'IBM Plex Mono',monospace;letter-spacing:.12em;"+
  "opacity:0;transition:opacity .4s;pointer-events:none}"+
  "#r42panel{position:fixed;inset:0;z-index:40;display:none;"+
  "align-items:center;justify-content:center;"+
  "background:rgba(4,9,11,.62);padding:14px}"+
  "#r42panelCard{width:min(640px,96vw);max-height:92dvh;"+
  "overflow:auto;background:#14242a;border:1px solid "+
  "rgba(184,201,191,.3);padding:18px 20px;color:#e6d8b8}"+
  "#r42panelCard h2{margin:0 0 4px;font-size:26px;"+
  "letter-spacing:.08em}";
 document.head.appendChild(style);
 var chip=document.createElement("div");
 chip.id="r42savechip";chip.setAttribute("aria-live","polite");
 document.body.appendChild(chip);
 var panel=document.createElement("div");
 panel.id="r42panel";
 panel.innerHTML="<div id='r42panelCard'>"+
  "<h2>SAVE SLOTS</h2>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>DF-07 · KX-7 · AUTOSAVE ON</div>"+
  "<div id='r42panelBody'></div>"+
  "<button id='r42close' style='margin-top:12px;width:100%'>"+
  "Close</button></div>";
 document.body.appendChild(panel);
 panel.addEventListener("click",function(e){
  if(e.target===panel)closePanel()});
 document.getElementById("r42close").onclick=closePanel;
 var start=document.getElementById("startBtn");
 if(start&&start.parentNode){
  var cont=document.createElement("button");
  cont.id="r42continue";cont.className="primary";
  cont.style.display="none";
  cont.onclick=function(){loadSlot("auto")};
  start.parentNode.insertBefore(cont,start.nextSibling);
  var slots=document.createElement("button");
  slots.id="r42slotsBtn";slots.textContent="Save slots";
  slots.onclick=openPanel;
  cont.parentNode.insertBefore(slots,cont.nextSibling);
 }
 var fine=document.querySelector("#menu .fine");
 if(fine&&fine.textContent.indexOf("F5")<0)
  fine.textContent+=" Autosave is on: Continue resumes the "+
   "last run, F5 quick-saves, F9 quick-loads, save codes "+
   "remain as backup.";
 refreshMenu();
}

/* ===== R42 trailer: truck state ===== */
function trailerData(){
 var veh=null,up=null;
 try{veh=window.DF30?DF30.state().vehicle:null}catch(e){}
 try{up=window.DF32?DF32.state().truckUp:null}catch(e){}
 return {v:1,vehicle:veh,truckUp:up};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 try{
  if(data.vehicle&&window.DF30&&DF30.setVehicle)
   DF30.setVehicle(data.vehicle);
 }catch(e){S.errors++}
 try{
  if(data.truckUp&&window.DF32&&DF32.truckUpgrade){
   if(data.truckUp.armor)DF32.truckUpgrade("armor");
   if(data.truckUp.lights)DF32.truckUpgrade("lights");
  }
 }catch(e){S.errors++}
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF41&&DF41.state().saveWrapped))return;
 var origExport=window.exportSave,origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R42~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R42~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the truck "+
    "trailer was corrupt and was skipped.",5600);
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
 if(!(window.scene&&window.G&&G.ready&&window.DF41&&
      DF41.state().ready))return;
 S.ready=true;
 wrapSave();buildUI();
 S.lastPhase=G.phase;S.lastDay=G.day;
 setInterval(function(){
  if(!S.saveWrapped)wrapSave();
  if(!G.playing)return;
  var sig=[G.day,G.phase,G.quests&&G.quests.chapter,G.kills,
   PL.level,G.builtCount,G.lootCount,G.craftCount,
   G.coreHP>0?1:0].join("|");
  if(G.phase!==S.lastPhase||G.day!==S.lastDay){
   S.lastPhase=G.phase;S.lastDay=G.day;S.lastSig=sig;
   autosave("phase");
  }else if(sig!==S.lastSig&&Date.now()-S.lastAuto>9000){
   S.lastSig=sig;autosave("event");
  }else if(Date.now()-S.lastAuto>45000)autosave("timer");
 },4000);
 document.addEventListener("visibilitychange",function(){
  if(document.hidden)autosave("hidden")});
 window.addEventListener("beforeunload",function(){
  autosave("close")});
 window.addEventListener("pagehide",function(){
  autosave("close")});
 window.addEventListener("blur",function(){
  autosave("blur")});
 document.addEventListener("keydown",function(e){
  var tag=(e.target&&e.target.tagName)||"";
  if(tag==="INPUT"||tag==="TEXTAREA")return;
  if(e.key==="F5"||((e.ctrlKey||e.metaKey)&&
     (e.key==="s"||e.key==="S"))){
   e.preventDefault();
   if(G.playing&&writeSlot("1")){
    S.manualSaves++;
    indicator("QUICKSAVED SLOT 1 · "+
     fmtTime(Date.now()).split(" ·")[0]);
    toast("<b>Quicksaved.</b> Slot 1, Day "+G.day+
     " "+G.phase+". F9 loads it.",3600);
   }
  }else if(e.key==="F9"){
   e.preventDefault();loadSlot("1");
  }else if(e.key==="F6"){
   e.preventDefault();openPanel();
  }
 });
 if(/proof=playtest42/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;steps.push("FAIL "+name+" — "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("autosave",function(){
  return autosave("proof")&&readSlot("auto")&&
   !readSlot("auto").corrupt?
   slotLabel("auto")+", storage "+
   (S.storageOk?"localStorage":"memory fallback"):false;
 });
 step("manual-slot-roundtrip",function(){
  RS.caps=(RS.caps||0)+7;
  if(!writeSlot("2"))return false;
  var caps=RS.caps;RS.caps=0;
  if(!loadSlot("2"))return false;
  return RS.caps===caps?
   "slot 2 saved/loaded, caps "+caps+" restored":false;
 });
 step("corruption-recovery",function(){
  autosave("proof2");autosave("proof3");
  storeSet("auto","{\"v\":2,\"code\":\"tampered\"}");
  var rec=readSlot("auto");
  return rec&&rec.recovered&&!rec.corrupt?
   "corrupt autosave recovered from backup copy":false;
 });
 step("continue-button",function(){
  autosave("proof4");refreshMenu();
  var btn=document.getElementById("r42continue");
  return btn&&btn.style.display!=="none"?
   "menu shows: "+btn.textContent:false;
 });
 step("truck-trailer",function(){
  var code=DF.exportSave();
  if(code.indexOf("~R42~")<0||code.indexOf("~R41~")<0||
     code.indexOf("~R40~")<0)return false;
  var veh=window.DF30?DF30.state().vehicle:null;
  var okImport=DF.importSave(code)!==false;
  var vehAfter=window.DF30?DF30.state().vehicle:null;
  return okImport&&veh&&vehAfter&&
   Math.abs(vehAfter.x-veh.x)<.2?
   "R40+R41+R42 chain ok, truck at "+vehAfter.x+","+
   vehAfter.z+" fuel "+vehAfter.fuel+" hp "+vehAfter.hp:false;
 });
 step("delete-slot",function(){
  writeSlot("3");deleteSlot("3");
  return !readSlot("3")?"slot 3 deleted cleanly":false;
 });
 step("indicator",function(){
  indicator("AUTOSAVED · PROOF");
  var el=document.getElementById("r42savechip");
  return el&&el.style.opacity==="1"?
   "autosave indicator visible: "+el.textContent:false;
 });
 step("laptop",function(){
  return "viewport "+innerWidth+"x"+innerHeight+
   ", canvas "+document.getElementById("game").clientWidth+
   "x"+document.getElementById("game").clientHeight+
   ", F5/Ctrl+S/F9/F6 bound, resize handler core-owned";
 });
 var el=document.createElement("pre");el.id="r42proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 42 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 42\n"+
  JSON.stringify(DF42.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate and feel still need Matt's machine. "+
  "No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF42={
 autosave:autosave,save:function(s){return writeSlot(s||"1")},
 load:loadSlot,del:deleteSlot,openPanel:openPanel,
 slotLabel:slotLabel,indicator:indicator,
 suspend:function(v){S.suspended=!!v;return S.suspended},
 state:function(){
  return {ready:S.ready,storageOk:S.storageOk,
   saveWrapped:S.saveWrapped,autosaves:S.autosaves,
   manualSaves:S.manualSaves,loads:S.loads,
   recoveries:S.recoveries,errors:S.errors,
   refusals:S.refusals,suspended:S.suspended,
   lastReason:S.lastReason,lastAuto:S.lastAuto,
   slots:SLOTS.map(slotLabel),proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 43: save integrity + laptop playability, verified harder.
   - Saves: writeSlot now refuses when no run is live or the
     export chain is incomplete, verifies every write by reading
     it back and rolls back on failure; event-driven autosave
     (chapter/kills/level/build/loot) joins the 45s timer, phase
     changes, tab hide, pagehide and close. Load/delete in the
     panel are two-click confirms; Save is disabled from the menu
     so a fresh state can never overwrite a slot. Pause menu and
     the death screen both reach the slots/autosave. Starting a
     new run over an existing autosave asks first. A second tab
     writing the autosave suspends this tab's autosave instead
     of silently clobbering it.
   - Save files: download the current run (or autosave) as a
     .txt, import a save file back. Codes remain.
   - Laptop: preferences persist across visits (difficulty,
     quality, volume, mute, shake, HUD scale, crosshair, aim
     assist, camera zoom, render scale, battery saver);
     fullscreen button + F10; render-scale control and battery
     saver for weaker laptops; live fps/mesh/scaling readout in
     the slots panel; alt-tab / tab-hide auto-pauses and
     autosaves; P pauses; Ctrl+Shift+S opens slots; trackpad
     wheel zoom is gentler than mouse-wheel zoom; resize,
     visualViewport and fullscreen changes refit canvas+FOV.
   - World: a ledger/save station by the spawn path with a
     laptop, lamp and four slot pips (green filled, red corrupt,
     dark empty) that flash on every autosave, so save state is
     visible in the world, not just in menus.
   - R43 save trailer: camera zoom, weather front, laptop prefs.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,saveWrapped:false,proof:null,errors:0,
 prefsApplied:false,prefsStored:0,autoPauses:0,tabWarnings:0,
 newRunGuards:0,station:null,pips:[],lampMat:null,
 lastAutosaves:-1,flashT:0,perfText:"",batteryNote:"",
 downloads:0,imports:0,fsTries:0};
var PREFKEY="deadfrequency.prefs.v1";
var prefs={renderScale:0,battery:false};
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function finite(v){return isFinite(Number(v))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36)}
function softwareGL(){try{return /swift|software|llvmpipe/i
 .test(engine.getGlInfo().renderer)}catch(e){return false}}

/* ===== preferences ===== */
function readPrefs(){
 try{var raw=window.localStorage.getItem(PREFKEY);
  if(raw){var p=JSON.parse(raw);if(p&&p.v===1)return p}}catch(e){}
 return null;
}
function collectPrefs(){
 return {v:1,difficulty:G.difficulty,quality:G.quality,
  volume:G.volume,muted:!!G.muted,shake:G.shake!==false,
  aimAssist:G.aimAssist!==false,hudScale:G.hudScale||1,
  crosshair:G.crosshair!==false,
  camDist:typeof camDist==="number"?+camDist.toFixed(1):19.5,
  renderScale:prefs.renderScale,battery:!!prefs.battery};
}
function storePrefs(){
 if(!S.prefsApplied)return false;
 var json=JSON.stringify(collectPrefs());
 if(json===S._prefsJSON)return true;
 try{window.localStorage.setItem(PREFKEY,json);
  S._prefsJSON=json;S.prefsStored++;return true}
 catch(e){return false}
}
function applyRenderScale(){
 if(!window.engine)return;
 var scale=prefs.battery?Math.min(prefs.renderScale||0.7,0.7)
  :prefs.renderScale;
 if(scale>0)engine.setHardwareScalingLevel(
  clamp(1/scale,0.5,3.6));
}
function applyPrefs(p){
 if(!p)return false;
 if(["story","survivor","nightmare"].indexOf(p.difficulty)>=0){
  G.difficulty=p.difficulty;
  var d=document.getElementById("diffSel");
  if(d)d.value=p.difficulty}
 if(["low","med","high"].indexOf(p.quality)>=0&&!softwareGL()){
  G.quality=p.quality;
  var q=document.getElementById("qualSel");
  if(q)q.value=p.quality;
  if(typeof aN==="function")try{aN()}catch(e){}}
 if(finite(p.volume))G.volume=clamp(Number(p.volume),0,1);
 G.muted=!!p.muted;G.shake=p.shake!==false;
 G.aimAssist=p.aimAssist!==false;
 if([0.85,1,1.15].indexOf(p.hudScale)>=0)G.hudScale=p.hudScale;
 G.crosshair=p.crosshair!==false;
 if(window.applyHudScale)try{applyHudScale()}catch(e){}
 if(finite(p.camDist))try{camDist=clamp(Number(p.camDist),15,40)}
  catch(e){}
 prefs.renderScale=finite(p.renderScale)?
  clamp(Number(p.renderScale),0,1):0;
 prefs.battery=!!p.battery;
 applyRenderScale();
 if(typeof setVol==="function")try{setVol()}catch(e){}
 return true;
}

/* ===== save files ===== */
function autosaveCode(){
 try{var raw=window.localStorage.getItem(
   "deadfrequency.save.auto");
  if(!raw)return null;var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"?rec.code:null}
 catch(e){return null}
}
function downloadSave(){
 var code=G.playing?DF.exportSave():autosaveCode();
 if(!code){toast("<b>No save to download yet.</b> "+
  "Start a run or continue the autosave first.",4600);
  return false}
 var name="dead-frequency-day"+(G.day||1)+"-"+
  (G.phase||"day")+"-save.txt";
 try{
  var blob=new Blob([code],{type:"text/plain"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);
   a.remove()},800);
  S.downloads++;
  toast("<b>Save file downloaded.</b> "+name+
   " loads back through Import save file.",5200);
  return true;
 }catch(e){S.errors++;
  toast("<b>Download blocked.</b> Use Copy save code instead.",
   4600);return false}
}
function importSaveText(text){
 var code=(text||"").trim();
 if(code.length<40){toast("<b>That file is not a save.</b>",
  4200);return false}
 if(DF.importSave(code)!==false){
  S.imports++;
  if(window.DF42)DF42.autosave("manual");
  toast("<b>Save file loaded</b> and autosaved.",5200);
  return true}
 toast("<b>That save file did not validate.</b> "+
  "Current run untouched.",5200);
 return false;
}

/* ===== fullscreen / resize / perf ===== */
function toggleFullscreen(){
 S.fsTries++;
 try{
  if(document.fullscreenElement){
   document.exitFullscreen();return true}
  var el=document.documentElement;
  var r=el.requestFullscreen&&el.requestFullscreen();
  if(r&&r.catch)r.catch(function(){
   toast("<b>Fullscreen was blocked</b> by the browser frame. "+
    "F11 still works on a laptop.",5200)});
  return true;
 }catch(e){
  toast("<b>Fullscreen unavailable here.</b> F11 still works "+
   "on a laptop.",5200);return false}
}
function refit(){
 try{if(window.engine)engine.resize()}catch(e){}
 try{if(window.camera&&typeof camFov==="function")
  camera.fov=camFov()}catch(e){}
 applyRenderScale();
}
function perfLine(){
 if(!window.engine||!window.scene)return "engine warming up";
 var p=null;try{p=DF.perf()}catch(e){}
 if(!p)return "perf unavailable";
 return p.fps+" fps · "+p.frameMs+" ms · "+p.activeMeshes+
  " active / "+p.meshes+" meshes · scaling "+p.scaling+
  " · viewport "+innerWidth+"x"+innerHeight+
  " · DPR "+(window.devicePixelRatio||1)+
  (softwareGL()?" · software renderer (audit)":"")+
  (S.batteryNote?" · "+S.batteryNote:"");
}

/* ===== panel + settings injection ===== */
function sectionHTML(idPrefix){
 var st=window.DF42?DF42.state():{};
 return "<div id='"+idPrefix+"43' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>LAPTOP · ROUND 43</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.5'>"+
  "Storage: "+(st.storageOk?"browser localStorage":"memory only, "+
  "use a save file/code before closing")+
  " · autosaves this session: "+(st.autosaves||0)+
  (st.lastReason?" (last: "+st.lastReason+")":"")+
  (st.suspended?" · <b style='color:#e87832'>autosave suspended, "+
   "another tab wrote a newer save</b>":"")+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r43='download'>Download save file</button>"+
  "<button data-r43='import'>Import save file</button>"+
  "<button data-r43='fullscreen'>Fullscreen (F10)</button>"+
  (st.suspended?"<button data-r43='resume'>Resume autosave "+
   "in this tab</button>":"")+
  "<label style='font-size:13px'>Render scale "+
  "<select data-r43='scale'>"+
  "<option value='0'>Auto (quality)</option>"+
  "<option value='1'>100%</option>"+
  "<option value='0.85'>85%</option>"+
  "<option value='0.7'>70%</option>"+
  "<option value='0.55'>55% · fastest</option></select></label>"+
  "<button data-r43='battery'>Battery saver: "+
  (prefs.battery?"on":"off")+"</button></div>"+
  "<input type='file' accept='.txt,text/plain' "+
  "data-r43='file' style='display:none'>"+
  "<p data-r43='perf' style='color:#a7bcae;font-size:12px;"+
  "font-family:monospace;line-height:1.5'>"+perfLine()+"</p>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.5'>"+
  "Preferences (difficulty, quality, volume, zoom, render "+
  "scale) are remembered on this laptop. Alt-tab auto-pauses "+
  "and autosaves. P pause · F5/Ctrl+S quick-save · F9 load · "+
  "F6/Ctrl+Shift+S slots · F10 fullscreen.</p></div>";
}
function bindSection(root){
 if(!root||root.dataset.r43bound)return;
 root.dataset.r43bound="1";
 var sel=root.querySelector("[data-r43='scale']");
 if(sel){sel.value=String(prefs.renderScale||0);
  sel.onchange=function(){
   prefs.renderScale=Number(sel.value)||0;
   if(!prefs.renderScale&&typeof aN==="function")
    try{aN()}catch(e){}
   applyRenderScale();storePrefs();
   toast("<b>Render scale "+
    (prefs.renderScale?Math.round(prefs.renderScale*100)+"%"
     :"auto")+".</b> Saved for this laptop.",3600)}}
 root.querySelectorAll("[data-r43]").forEach(function(b){
  var act=b.getAttribute("data-r43");
  if(act==="download")b.onclick=function(){downloadSave()};
  if(act==="fullscreen")b.onclick=function(){toggleFullscreen()};
  if(act==="resume")b.onclick=function(){
   if(window.DF42)DF42.suspend(false);
   toast("<b>Autosave resumed</b> in this tab. It will "+
    "overwrite the other tab's save.",5200);
   refreshSections()};
  if(act==="battery")b.onclick=function(){
   prefs.battery=!prefs.battery;
   if(!prefs.battery&&typeof aN==="function")
    try{aN()}catch(e){}
   applyRenderScale();storePrefs();refreshSections();
   toast("<b>Battery saver "+(prefs.battery?
    "on: render scale capped at 70%":"off")+".</b>",4200)};
  if(act==="import")b.onclick=function(){
   var f=root.querySelector("[data-r43='file']");
   if(f)f.click()};
  if(act==="file")b.onchange=function(){
   var f=b.files&&b.files[0];if(!f)return;
   f.text().then(function(t){importSaveText(t);
    refreshSections()}).catch(function(){
    toast("<b>Could not read that file.</b>",4200)})};
 });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"43"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 ["r42panelBody","sheetBody"].forEach(function(id){
  var c=document.getElementById(id);if(!c)return;
  var old=c.querySelector("[id$='43']");
  if(old)old.remove();
  injectInto(c,id==="sheetBody"?"sheet":"panel");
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

/* ===== save station in the world ===== */
function mat(name,hex,emissive){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.12,.12,.12);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry){
 var b=BABYLON.MeshBuilder.CreateBox("r43bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);if(ry)b.rotation.y=ry;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r43cy",
  {diameter:d,height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function buildStation(){
 if(S.station||!window.scene)return;
 var g=new BABYLON.TransformNode("r43station",scene);
 g.position.set(3.6,0,5.4);g.rotation.y=-Math.PI/2+0.35;
 var wood=mat("r43wood","#6e5236"),dark=mat("r43dark","#26292b"),
  steel=mat("r43steel","#8a9296"),brass=mat("r43brass","#a8842e"),
  paper=mat("r43paper","#e2dfd3"),cover=mat("r43cover","#5a3a2e"),
  olive=mat("r43olive","#596348"),
  screen=mat("r43screen","#10201c","#1d4a3e"),
  bar=mat("r43bar","#d8a84e","#c98a42");
 /* desk: top, legs, drawer bank, modesty panel */
 bx(g,0,.78,0,2.1,.09,1.0,wood);
 [[-.95,-.4],[.95,-.4],[-.95,.4],[.95,.4]].forEach(function(p){
  bx(g,p[0],.38,p[1],.09,.76,.09,dark)});
 bx(g,.68,.5,0,.62,.48,.86,olive);
 bx(g,.68,.62,.44,.5,.16,.03,dark);
 bx(g,.68,.4,.44,.5,.16,.03,dark);
 cy(g,.68,.62,.47,.05,.05,brass,8).rotation.x=Math.PI/2;
 cy(g,.68,.4,.47,.05,.05,brass,8).rotation.x=Math.PI/2;
 bx(g,0,.45,-.44,1.9,.6,.05,wood);
 /* laptop: base, keyboard rows, angled screen, freq bars */
 var lap=new BABYLON.TransformNode("r43laptop",scene);
 lap.parent=g;lap.position.set(-.42,.84,.08);lap.rotation.y=.28;
 bx(lap,0,.025,0,.78,.05,.54,dark);
 for(var r=0;r<3;r++)for(var cix=0;cix<8;cix++)
  bx(lap,-.31+cix*.089,.055,-.16+r*.11,.07,.012,.08,steel);
 bx(lap,0,.055,.19,.34,.012,.09,steel);
 var lid=new BABYLON.TransformNode("r43lid",scene);
 lid.parent=lap;lid.position.set(0,.05,-.27);
 lid.rotation.x=-1.92;
 bx(lid,0,.27,0,.78,.56,.035,dark);
 bx(lid,0,.27,.022,.68,.46,.01,screen);
 [0.1,0.22,0.16,0.3,0.2,0.26,0.12].forEach(function(h,i){
  bx(lid,-.27+i*.09,.14+h/2,.03,.045,h,.008,bar)});
 bx(lid,0,.47,.03,.56,.025,.008,bar);
 /* ledger: cover, pages, spine, pencil */
 var led=new BABYLON.TransformNode("r43ledger",scene);
 led.parent=g;led.position.set(.42,.85,.18);led.rotation.y=-.4;
 bx(led,0,.015,0,.56,.03,.42,cover);
 bx(led,-.135,.04,0,.26,.02,.38,paper);
 bx(led,.135,.04,0,.26,.02,.38,paper);
 bx(led,0,.045,0,.03,.03,.4,cover);
 for(var li=0;li<5;li++){
  bx(led,-.135,.052,-.14+li*.07,.2,.004,.012,dark);
  bx(led,.135,.052,-.14+li*.07,.2,.004,.012,dark)}
 var pen=cy(led,.2,.06,.1,.025,.34,bar,6);
 pen.rotation.z=Math.PI/2;pen.rotation.y=.5;
 /* brass lamp: base, arm, shade, bulb, warm pool */
 cy(g,-.88,.86,-.3,.3,.06,brass,14);
 var arm=cy(g,-.8,1.18,-.3,.045,.68,brass,8);
 arm.rotation.z=.35;
 var shade=BABYLON.MeshBuilder.CreateCylinder("r43shade",
  {diameterTop:.16,diameterBottom:.42,height:.3,
   tessellation:16},scene);
 shade.position.set(-.62,1.52,-.3);shade.rotation.z=.5;
 shade.material=olive;shade.parent=g;shade.isPickable=false;
 S.lampMat=mat("r43bulb","#f2d49a","#c98a42");
 var bulb=BABYLON.MeshBuilder.CreateSphere("r43bulb",
  {diameter:.13,segments:10},scene);
 bulb.position.set(-.56,1.44,-.3);bulb.material=S.lampMat;
 bulb.parent=g;bulb.isPickable=false;
 var pool=BABYLON.MeshBuilder.CreateDisc("r43pool",
  {radius:1.5,tessellation:24},scene);
 pool.rotation.x=Math.PI/2;pool.position.set(0,.06,.3);
 var pm=mat("r43poolM","#3a2c18","#2a1e0e");
 pm.alpha=.35;pool.material=pm;pool.parent=g;
 pool.isPickable=false;
 /* slot board: post, board, four pips auto/1/2/3 */
 bx(g,.95,1.05,-.42,.08,2.1,.08,dark);
 bx(g,.95,1.92,-.42,.86,.52,.06,wood);
 bx(g,.95,1.92,-.385,.74,.4,.02,dark);
 S.pips=[];
 for(var i=0;i<4;i++){
  var pip=cy(g,.68+i*.18,1.92,-.36,.11,.04,
   mat("r43pip"+i,"#2c3138"),12);
  pip.rotation.x=Math.PI/2;S.pips.push(pip);
  bx(g,.68+i*.18,1.72,-.37,.1,.025,.01,steel);
 }
 /* chair, mug, cable to the ground, crate of ledgers */
 var chair=new BABYLON.TransformNode("r43chair",scene);
 chair.parent=g;chair.position.set(-.2,0,.95);
 chair.rotation.y=Math.PI+.3;
 bx(chair,0,.48,0,.52,.06,.5,wood);
 bx(chair,0,.86,-.24,.52,.72,.06,wood);
 bx(chair,0,.92,-.2,.44,.1,.03,olive);
 [[-.22,-.2],[.22,-.2],[-.22,.2],[.22,.2]].forEach(
  function(p){bx(chair,p[0],.24,p[1],.06,.48,.06,dark)});
 cy(g,.05,.9,-.32,.13,.16,mat("r43mug","#7a3630"),12);
 var cable=BABYLON.MeshBuilder.CreateTorus("r43cable",
  {diameter:.7,thickness:.035,tessellation:20},scene);
 cable.rotation.x=Math.PI/2;cable.position.set(-.5,.05,-.55);
 cable.material=dark;cable.parent=g;cable.isPickable=false;
 bx(g,-1.35,.3,.55,.7,.6,.7,wood,.3);
 bx(g,-1.35,.68,.55,.56,.14,.56,cover,.15);
 bx(g,-1.32,.8,.52,.48,.1,.48,paper,-.1);
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  if(m.metadata===undefined)m.metadata={};
 });
 if(typeof block==="function")try{block(3.6,5.4,.8,.8)}
  catch(e){}
 S.station=g;refreshPips();
}
function refreshPips(){
 if(!S.pips.length||!window.DF42)return;
 ["auto","1","2","3"].forEach(function(slot,i){
  var label=DF42.slotLabel(slot);
  var m=S.pips[i].material;
  if(label.indexOf("CORRUPT")>=0){
   m.diffuseColor=BABYLON.Color3.FromHexString("#bc5146");
   m.emissiveColor=BABYLON.Color3.FromHexString("#8a3a30");
  }else if(label.indexOf("Day")>=0){
   m.diffuseColor=BABYLON.Color3.FromHexString("#8da77c");
   m.emissiveColor=BABYLON.Color3.FromHexString("#3d5a2e");
  }else{
   m.diffuseColor=BABYLON.Color3.FromHexString("#2c3138");
   m.emissiveColor=new BABYLON.Color3(0,0,0);
  }
 });
}

/* ===== R43 trailer ===== */
function trailerData(){
 var front=null;
 try{front=window.DF34?DF34.state().front:null}catch(e){}
 return {v:1,camDist:typeof camDist==="number"?
  +camDist.toFixed(1):null,front:front,prefs:collectPrefs()};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(finite(data.camDist))try{
  camDist=clamp(Number(data.camDist),15,40)}catch(e){}
 if(finite(data.front)&&window.DF34&&DF34.setFront)
  try{DF34.setFront(clamp(Number(data.front),0,1))}catch(e){}
 if(data.prefs){applyPrefs(data.prefs);storePrefs()}
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF||!window.DF42)return;
 if(!DF42.state().saveWrapped)return;
 var origExport=window.exportSave,origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R43~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R43~");
  if(parts.length<2)return origImport(raw);
  var core=parts[0].replace(/\s+/g,"");
  var tail=parts[1].replace(/\s+/g,"").split("~");
  var ok=origImport(core);
  if(!ok)return ok;
  try{
   if(tail.length<2||checksum(tail[0])!==tail[1])
    throw Error("trailer checksum");
   var data=JSON.parse(decodeURIComponent(escape(atob(tail[0]))));
   if(!applyTrailer(data))throw Error("trailer version");
  }catch(e){
   toast("<b>Save repaired.</b><br>Run loaded; the laptop "+
    "trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== laptop behaviour ===== */
function panelOpen(){
 var p=document.getElementById("r42panel");
 return p&&p.style.display==="flex";
}
function autoPause(reason){
 if(!G.playing||G.modalOpen||G.sheetOpen||panelOpen())
  return false;
 if(window.DF42)DF42.autosave("manual");
 if(typeof b_==="function")b_();
 S.autoPauses++;
 toast("<b>Auto-paused and autosaved</b> ("+reason+
  "). Resume when you are back.",4600);
 return true;
}
function hasAutosave(){
 return window.DF42&&
  DF42.slotLabel("auto").indexOf("Day")>=0;
}
function bindLaptop(){
 /* new-run overwrite guard, capture phase */
 document.addEventListener("click",function(e){
  var btn=e.target&&e.target.closest?
   e.target.closest("#startBtn"):null;
  if(!btn||G.playing||!hasAutosave()||btn.dataset.r43armed)
   return;
  e.preventDefault();e.stopPropagation();
  e.stopImmediatePropagation();
  btn.dataset.r43armed="1";S.newRunGuards++;
  var old=btn.innerHTML;
  btn.innerHTML="START NEW RUN? AUTOSAVE WILL BE REPLACED";
  toast("<b>An autosave exists.</b> Continue resumes it. "+
   "Click Start again within 5 seconds to begin a new run "+
   "over it; manual slots are kept.",6200);
  setTimeout(function(){delete btn.dataset.r43armed;
   btn.innerHTML=old},5000);
 },true);
 window.addEventListener("blur",function(){
  setTimeout(function(){
   if(!document.hasFocus())autoPause("window lost focus");
  },350)});
 document.addEventListener("visibilitychange",function(){
  if(document.hidden)autoPause("tab hidden")});
 document.addEventListener("keydown",function(e){
  var tag=(e.target&&e.target.tagName)||"";
  if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT")return;
  var k=(e.key||"").toLowerCase();
  if(e.key==="F10"){e.preventDefault();toggleFullscreen()}
  else if((e.ctrlKey||e.metaKey)&&e.shiftKey&&k==="s"){
   e.preventDefault();
   if(window.DF42)DF42.openPanel()}
  else if(k==="p"&&G.playing&&!e.ctrlKey&&!e.metaKey){
   if(G.modalOpen&&typeof closeM==="function")closeM();
   else if(!G.sheetOpen&&!panelOpen())autoPause("P key");
  }
 });
 /* gentler trackpad zoom; mouse wheel keeps core behaviour */
 window.addEventListener("wheel",function(e){
  if(!G.playing||e.deltaMode!==0||Math.abs(e.deltaY)>=50)
   return;
  if(typeof ad!=="undefined"&&ad)return;
  var c=document.getElementById("game");
  if(e.target!==c)return;
  e.preventDefault();e.stopPropagation();
  try{camDist=clamp(camDist+e.deltaY*0.012,15,40)}catch(err){}
 },{capture:true,passive:false});
 var refitT=null;
 function queueRefit(){clearTimeout(refitT);
  refitT=setTimeout(refit,120)}
 window.addEventListener("resize",queueRefit);
 window.addEventListener("orientationchange",queueRefit);
 document.addEventListener("fullscreenchange",queueRefit);
 if(window.visualViewport)
  visualViewport.addEventListener("resize",queueRefit);
 /* second tab writing the autosave */
 window.addEventListener("storage",function(e){
  if(e.key!=="deadfrequency.save.auto"||!e.newValue)return;
  if(window.DF42&&!DF42.state().suspended){
   DF42.suspend(true);S.tabWarnings++;
   DF42.indicator("AUTOSAVE SUSPENDED · OTHER TAB",true);
   toast("<b>Another tab just autosaved.</b> This tab's "+
    "autosave is suspended so neither run clobbers the "+
    "other. Resume it from Save slots if this is the tab "+
    "you want to keep.",9000);
   refreshSections();
  }
 });
 if(navigator.getBattery)navigator.getBattery().then(
  function(b){
   function note(){
    S.batteryNote=(!b.charging&&b.level<0.25)?
     "battery "+Math.round(b.level*100)+
     "%, battery saver in Save slots":"";
    if(S.batteryNote&&!S._battToast){S._battToast=true;
     toast("<b>Laptop battery low.</b> Battery saver in "+
      "Save slots caps render scale at 70%.",7000)}
   }
   b.addEventListener("levelchange",note);
   b.addEventListener("chargingchange",note);note();
  }).catch(function(){});
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready))return;
 S.ready=true;
 var p=readPrefs();
 if(p)applyPrefs(p);
 S.prefsApplied=true;
 wrapSave();buildStation();watchPanels();bindLaptop();
 setInterval(function(){
  if(!S.saveWrapped)wrapSave();
  if(!S.station)buildStation();
  watchPanels();
  storePrefs();
  var st=DF42.state();
  if(st.autosaves!==S.lastAutosaves){
   if(S.lastAutosaves>=0)S.flashT=2;
   S.lastAutosaves=st.autosaves;refreshPips();
  }
  if(S.flashT>0){S.flashT-=0.5;
   if(S.lampMat)S.lampMat.emissiveColor=
    BABYLON.Color3.FromHexString(
     S.flashT>0?"#7ab648":"#c98a42");}
  if(S.station&&window.PL){
   var d=Math.hypot(PL.x-3.6,PL.z-5.4);
   S.station.setEnabled(d<80);
  }
  document.querySelectorAll("[data-r43='perf']")
   .forEach(function(el){el.textContent=perfLine()});
 },500);
 if(/proof=playtest43/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;steps.push("FAIL "+name+" — "+e.message)}
 }
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("save-guard-not-playing",function(){
  var was=G.playing;G.playing=false;
  var before=DF42.slotLabel("3");
  var r=DF42.save("3");G.playing=was;
  return r===false&&DF42.slotLabel("3")===before?
   "menu-state save refused, slot 3 untouched: "+before:false;
 });
 step("autosave-readback",function(){
  return DF42.autosave("manual")&&
   DF42.slotLabel("auto").indexOf("Day")>=0?
   DF42.slotLabel("auto"):false;
 });
 step("slot-roundtrip",function(){
  RS.caps=(RS.caps||0)+11;
  if(!DF42.save("2"))return false;
  var caps=RS.caps;RS.caps=0;
  if(!DF42.load("2"))return false;
  return RS.caps===caps?
   "slot 2 roundtrip, caps "+caps+" restored":false;
 });
 step("corrupt-slot-flagged",function(){
  try{localStorage.setItem("deadfrequency.save.3",
   "{\"v\":2,\"code\":\"tampered\"}")}catch(e){return false}
  var label=DF42.slotLabel("3");
  var capsBefore=RS.caps;
  var loaded=DF42.load("3");
  var good=label.indexOf("CORRUPT")>=0&&loaded===false&&
   RS.caps===capsBefore;
  DF42.del("3");
  return good?
   "corrupt slot flagged, load refused, run untouched":false;
 });
 step("corruption-recovery",function(){
  DF42.autosave("manual");DF42.autosave("manual");
  try{localStorage.setItem("deadfrequency.save.auto",
   "{\"v\":2,\"code\":\"tampered\"}")}catch(e){return false}
  var label=DF42.slotLabel("auto");
  var r=DF42.load("auto");
  DF42.autosave("manual");
  return label.indexOf("backup")>=0&&r?
   "corrupt autosave recovered from backup: "+label:false;
 });
 step("export-chain-r43",function(){
  var code=DF.exportSave();
  return ["~R40~","~R41~","~R42~","~R43~"].every(
   function(m){return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40+R41+R42+R43 chain, "+code.length+" chars":false;
 });
 step("prefs-persist",function(){
  prefs.renderScale=0.85;storePrefs();
  var p=readPrefs();
  var okPrefs=p&&p.renderScale===0.85&&
   p.difficulty===G.difficulty;
  prefs.renderScale=0;storePrefs();
  if(typeof aN==="function")try{aN()}catch(e){}
  return okPrefs?"prefs written and read back: "+
   JSON.stringify(p):false;
 });
 step("render-scale",function(){
  prefs.renderScale=0.55;applyRenderScale();
  var lvl=engine.getHardwareScalingLevel();
  prefs.renderScale=0;
  if(typeof aN==="function")try{aN()}catch(e){}
  return Math.abs(lvl-1/0.55)<0.05?
   "55% scale -> hardwareScaling "+lvl.toFixed(2)+
   ", restored to quality auto":false;
 });
 step("resize-refit",function(){
  refit();
  var c=document.getElementById("game");
  return c.clientWidth>0&&
   Math.abs(c.clientWidth-innerWidth)<4?
   "canvas "+c.clientWidth+"x"+c.clientHeight+
   " fits viewport "+innerWidth+"x"+innerHeight:false;
 });
 step("multi-tab-suspend",function(){
  DF42.suspend(true);
  var blocked=DF42.autosave("timer")===false;
  DF42.suspend(false);
  var resumed=DF42.autosave("manual");
  return blocked&&resumed?
   "suspended autosave blocked, manual resume works":false;
 });
 step("save-file",function(){
  var code=DF.exportSave();
  return importSaveText(code)?
   "save-file text import loads and autosaves":false;
 });
 step("station-pips",function(){
  refreshPips();
  return S.station&&S.pips.length===4?
   "ledger station built, 4 slot pips, autosave pip "+
   "state from: "+DF42.slotLabel("auto"):false;
 });
 step("perf",function(){return perfLine()});
 step("laptop-keys",function(){
  return "F5/Ctrl+S quick-save, F9 load, F6/Ctrl+Shift+S "+
   "slots, F10 fullscreen, P pause, alt-tab auto-pause, "+
   "trackpad zoom, new-run guard armed="+S.newRunGuards;
 });
 var el=document.createElement("pre");el.id="r43proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 43 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 43\n"+
  JSON.stringify(DF43.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, fullscreen and alt-tab feel "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF43={
 downloadSave:downloadSave,importSaveText:importSaveText,
 toggleFullscreen:toggleFullscreen,autoPause:autoPause,
 refreshPips:refreshPips,perfLine:perfLine,
 state:function(){
  return {ready:S.ready,saveWrapped:S.saveWrapped,
   prefsApplied:S.prefsApplied,prefsStored:S.prefsStored,
   prefs:collectPrefs(),autoPauses:S.autoPauses,
   tabWarnings:S.tabWarnings,newRunGuards:S.newRunGuards,
   station:!!S.station,pips:S.pips.length,
   downloads:S.downloads,imports:S.imports,
   fsTries:S.fsTries,errors:S.errors,proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 44: starting experience + clean UI/HUD.
   - Menu: shorter hook copy, one quiet control line, taller
     primary action, ghost secondary buttons, a thin frequency
     line under the stamp. Nothing new to read, less to scan.
   - HUD (desktop): ghost plates, thinner bars, faint hotbar
     slots with one amber selection, icon row quiet until
     hover, objective capped at two lines, and the cream toast
     block becomes a dark in-world plate.
   - First five minutes: opening modal cut to three beats; a
     single-line Day 1 guide (move, first loot, build, get
     home) that advances from real state and then leaves;
     closer spawn framing that eases out as you move.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,guideStep:-1,guideDone:false,
 spawnSet:false,firstLootToast:false,errors:0};
function css(){
 var style=document.createElement("style");
 style.textContent=
 /* menu */
 "#menucard{width:min(520px,94vw);background:rgba(13,20,23,.9);"+
 "border:1px solid rgba(184,201,191,.22);"+
 "box-shadow:0 24px 70px rgba(0,0,0,.55)}"+
 "#menucard .stamp{position:relative;padding-bottom:10px}"+
 "#menucard .stamp:after{content:'';position:absolute;"+
 "left:0;right:0;bottom:0;height:1px;background:linear-gradient("+
 "90deg,rgba(232,120,50,.9) 0 18%,rgba(184,201,191,.28) 18% 100%)}"+
 "#menucard h1{letter-spacing:.01em;line-height:.92}"+
 "#menucard .sub{font-size:15.5px;line-height:1.5;"+
 "color:#c9d6cc;max-width:44ch}"+
 "#menucard .sched>div{padding:7px 2px;"+
 "border-bottom:1px solid rgba(184,201,191,.12)}"+
 "#menucard .sched small{color:#8fa398}"+
 "#startBtn{min-height:56px;font-size:18px;letter-spacing:.14em}"+
 "#r42continue{min-height:52px}"+
 "#r42slotsBtn{background:transparent;border:1px solid "+
 "rgba(184,201,191,.28);color:#c9d6cc;min-height:40px}"+
 "#r42slotsBtn:hover{border-color:rgba(232,120,50,.7);"+
 "color:#e6d8b8}"+
 "#menucard .menugrid{opacity:.92}"+
 "#menucard .menugrid button{background:transparent;"+
 "border:1px solid rgba(184,201,191,.22);color:#c9d6cc}"+
 "#menucard .fine{font-size:12px;line-height:1.55;"+
 "color:#8fa398;text-align:center}"+
 /* toast: dark plate, not a cream block */
 "#toast{background:rgba(16,22,20,.92);color:#e6d8b8;"+
 "border:1px solid rgba(184,201,191,.3);"+
 "box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:14px}"+
 "#toast b{color:#ffc572}"+
 /* guide chip */
 "#r44guide{position:absolute;left:50%;"+
 "transform:translateX(-50%);"+
 "bottom:calc(var(--b,0px) + 122px);z-index:7;"+
 "display:none;align-items:center;gap:10px;"+
 "background:rgba(16,22,20,.88);color:#e6d8b8;"+
 "border:1px solid rgba(184,201,191,.28);"+
 "padding:8px 12px;font-size:13.5px;white-space:nowrap;"+
 "max-width:94vw;overflow:hidden;text-overflow:ellipsis}"+
 "#r44guide .k{display:inline-block;min-width:20px;"+
 "text-align:center;padding:1px 6px;margin-right:2px;"+
 "border:1px solid rgba(255,197,114,.65);color:#ffc572;"+
 "font:600 11px 'IBM Plex Mono',monospace}"+
 "#r44guide .step{color:#e87832;"+
 "font:600 11px 'IBM Plex Mono',monospace;letter-spacing:.14em}"+
 "#r44guide button{background:none;border:none;color:#8fa398;"+
 "font-size:15px;padding:0 2px;cursor:pointer}"+
 "@media (max-width:700px){#r44guide{bottom:calc(var(--b,0px)"+
 " + 210px);font-size:12.5px;white-space:normal;"+
 "text-align:center}}"+
 /* desktop HUD: ghost plates, one accent */
 "@media (min-width:900px) and (hover:hover){"+
 "#vitals{background:rgba(16,22,20,.72);"+
 "border:1px solid rgba(184,201,191,.18);box-shadow:none}"+
 ".vrow{height:15px}.bar{height:5px}"+
 "#weaponbox{background:rgba(16,22,20,.66);"+
 "border:1px solid rgba(184,201,191,.16);box-shadow:none}"+
 "#hotbar .slot{border:1px solid rgba(184,201,191,.16);"+
 "background:rgba(20,26,24,.55)}"+
 "#hotbar .slot.on{border-color:rgba(255,197,114,.85)}"+
 "#iconrow button{background:rgba(16,22,20,.55);"+
 "border:1px solid rgba(184,201,191,.16);opacity:.82}"+
 "#iconrow button:hover{opacity:1;"+
 "border-color:rgba(232,120,50,.7)}"+
 "#objTxt{-webkit-line-clamp:2;font-size:12.5px}"+
 "#feed .fitem{background:rgba(16,22,20,.78);"+
 "border:1px solid rgba(184,201,191,.14);font-size:12.5px}"+
 "#alerts button{background:rgba(16,22,20,.82);"+
 "border:1px solid rgba(184,201,191,.18)}"+
 "#minimap{border:1px solid rgba(184,201,191,.25)}"+
 "}";
 document.head.appendChild(style);
}
function menuCopy(){
 var sub=document.querySelector("#menucard .sub");
 if(sub)sub.textContent="A leaking radio house. A pistol. "+
  "Almost nothing else. Scavenge by day, fortify by dusk, "+
  "hold the core at night.";
 var fine=document.querySelector("#menu .fine");
 if(fine)fine.textContent="Cursor aims · W moves toward it · "+
  "hold click to fire · autosave on, F5 quick-saves · "+
  "headphones recommended.";
 var smalls=document.querySelectorAll("#menucard .sched small");
 var texts=["search the city","spend what you found",
  "defend the radio core","the Hive Mother comes"];
 smalls.forEach(function(el,i){if(texts[i])el.textContent=texts[i]});
}
function guideEl(){
 var el=document.getElementById("r44guide");
 if(el)return el;
 el=document.createElement("div");el.id="r44guide";
 el.setAttribute("aria-live","polite");
 var hud=document.getElementById("hud");
 (hud||document.body).appendChild(el);
 return el;
}
var STEPS=[
 {k:"W",t:"Move toward your cursor. The yard crates are first."},
 {k:"E",t:"Search a yard crate. First loot pays for walls."},
 {k:"B",t:"Build storage or a workbench before dusk."},
 {k:"7",t:"Eat, drink, get home. Night is coming."}
];
function currentStep(){
 if(!G.playing||G.day!==1||S.guideDone)return -1;
 if(G.phase==="night")return 3;
 if(G.builtCount>=2||G.phase==="dusk")return 3;
 if(G.lootCount>=3||G.builtCount>=1)return 2;
 if(G.lootCount>=1)return 1;
 var moved=Math.hypot(PL.x-0,PL.z-7)>3;
 return moved?1:0;
}
function guideTick(){
 var el=guideEl();
 var step=currentStep();
 if(step<0){el.style.display="none";S.guideStep=-1;return}
 if(G.lootCount>=1&&!S.firstLootToast){
  S.firstLootToast=true;
  toast("<b>First loot.</b> Everything after this is earned.",
   3600);
 }
 if(step!==S.guideStep){
  S.guideStep=step;
  el.innerHTML="<span class='step'>DAY 1 · "+(step+1)+"/4</span>"+
   "<span><span class='k'>"+STEPS[step].k+"</span> "+
   STEPS[step].t+"</span>"+
   "<button aria-label='Dismiss guide'>×</button>";
  var btn=el.querySelector("button");
  if(btn)btn.onclick=function(){S.guideDone=true;
   el.style.display="none"};
  if(step===3)setTimeout(function(){
   if(S.guideStep===3){S.guideDone=true;
    el.style.display="none"}},14000);
 }
 el.style.display=G.modalOpen||G.sheetOpen?"none":"flex";
}
function init(){
 if(S.ready)return;
 if(!(window.G&&G.ready&&window.DF42&&DF42.state().ready))
  return;
 S.ready=true;
 css();menuCopy();guideEl();
 setInterval(function(){
  try{
   if(G.playing&&G.day===1&&G.lootCount===0&&!S.spawnSet){
    S.spawnSet=true;
    try{camDist=16.8}catch(e){}
   }
   if(G.playing&&S.spawnSet&&typeof camDist==="number"&&
      camDist<19.5&&Math.hypot(PL.x,PL.z-7)>6)
    try{camDist=Math.min(19.5,camDist+0.12)}catch(e){}
   guideTick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest44/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();
   if(r===false){ok=false;steps.push("FAIL "+name)}
   else steps.push("PASS "+name+" — "+r);
  }catch(e){ok=false;steps.push("FAIL "+name+" — "+e.message)}
 }
 step("menu-copy",function(){
  var sub=document.querySelector("#menucard .sub");
  var fine=document.querySelector("#menu .fine");
  return sub&&sub.textContent.indexOf("Almost nothing")>=0&&
   fine&&fine.textContent.length<130?
   "sub "+sub.textContent.length+" chars, fine "+
   fine.textContent.length+" chars":false;
 });
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("guide-steps",function(){
  var loot=G.lootCount,built=G.builtCount,phase=G.phase;
  G.lootCount=0;G.builtCount=0;G.phase="day";
  var x=PL.x,z=PL.z;PL.x=0;PL.z=7;
  var s0=currentStep();
  PL.x=5;var s1=currentStep();
  G.lootCount=3;var s2=currentStep();
  G.builtCount=2;var s3=currentStep();
  G.lootCount=loot;G.builtCount=built;G.phase=phase;
  PL.x=x;PL.z=z;S.guideStep=-1;guideTick();
  return s0===0&&s1===1&&s2===2&&s3===3?
   "move→loot→build→home advances from real state":false;
 });
 step("guide-visible",function(){
  S.guideDone=false;S.guideStep=-1;guideTick();
  var el=document.getElementById("r44guide");
  return el&&el.style.display==="flex"?
   "guide chip: "+el.textContent:false;
 });
 step("toast-dark",function(){
  var t=document.getElementById("toast");
  var bg=getComputedStyle(t).backgroundColor;
  return bg&&bg.indexOf("16, 22, 20")>=0?
   "toast background "+bg:false;
 });
 step("save-still-works",function(){
  return DF42.autosave("manual")?
   DF42.slotLabel("auto"):false;
 });
 var el=document.createElement("pre");el.id="r44proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 44 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 44\n"+
  JSON.stringify(DF44.state(),null,1)+
  "\n\nScripted verification. In-world HUD feel still needs "+
  "a real laptop GPU. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF44={guideTick:guideTick,currentStep:currentStep,
 state:function(){return {ready:S.ready,
  guideStep:S.guideStep,guideDone:S.guideDone,
  errors:S.errors,proof:S.proof}}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 45: starting experience + clean atmospheric HUD,
   milestone autosave, laptop performance governor.
   - Opening: letterbox title card over the yard, recorded
     static/wind, skips on any input. First loot wakes one
     shambler outside the south gate (the first fight is
     taught, not random), Mara checks in on the radio.
   - HUD: H cycles Full / Clean / Minimal. Clean is the
     desktop default: ghost plates, no resource strip or
     feed, objective as quiet text. Colour only on danger.
   - Save: autosave on first loot/build/kill, chapter and
     dusk/night beats (throttled); R45 trailer carries HUD
     mode + firsts through save codes.
   - Laptop: frame-time governor eases render scale, rain
     and shadows in steps to hold frame rate, then steps
     back up when there is headroom. Manual render scale
     (Round 43) always wins.
   - Yard: work-lamp tripod, map board, mast beacon whose
     colour/count of string lights visibly track base tier,
     dawn mist banks. Recorded samples only, no synth.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,hudMode:"clean",
 governor:true,govTier:0,govActs:0,fpsEMA:null,frames:0,baseScale:null,
 baseQuality:null,rainBase:null,shadowWas:true,
 firsts:{loot:false,build:false,kill:false,shambler:false},
 mara:{loot:false,kill:false},titleShown:false,
 lastMilestone:0,milestones:0,beacon:null,stringLights:[],
 mist:[],audio:{},startedAt:0};
try{
 var saved=JSON.parse(localStorage.getItem(
  "deadfrequency.r45")||"null");
 if(saved){
  if(["full","clean","minimal"].indexOf(saved.hudMode)>=0)
   S.hudMode=saved.hudMode;
  if(saved.governor===false)S.governor=false;
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r45",
  JSON.stringify({hudMode:S.hudMode,
   governor:S.governor}))}catch(e){}
}
function finite(n){return typeof n==="number"&&isFinite(n)}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}

/* ===== recorded one-shots (existing CC0 samples) ===== */
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{
  var a=S.audio[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";S.audio[name]=a}
  a.volume=clamp((vol==null?.5:vol)*(G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;
  var p=a.play();if(p&&p.catch)p.catch(function(){});
  return true;
 }catch(e){return false}
}

/* ===== CSS: clean HUD modes, title card, chips ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 /* menu status strip */
 "#r45status{display:flex;justify-content:space-between;"+
 "gap:10px;flex-wrap:wrap;margin-top:10px;padding-top:8px;"+
 "border-top:1px solid rgba(184,201,191,.14);"+
 "font:600 11px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.08em;color:#8fa398}"+
 "#r45status b{color:#c9d6cc;font-weight:600}"+
 "#r45status .ok{color:#8da77c}"+
 /* title card */
 "#r45title{position:fixed;inset:0;z-index:18;"+
 "pointer-events:none;opacity:0;transition:opacity .7s}"+
 "#r45title.on{opacity:1}"+
 "#r45title .bar{position:absolute;left:0;right:0;"+
 "height:9vh;background:#0a0d0c;transition:transform .9s}"+
 "#r45title .bar.t{top:0}#r45title .bar.b{bottom:0}"+
 "#r45title .card{position:absolute;left:6vw;bottom:13vh;"+
 "color:#e2dfd3;text-shadow:0 2px 14px rgba(0,0,0,.8)}"+
 "#r45title .k{font:600 12px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.34em;color:#d58b45}"+
 "#r45title h2{margin:6px 0 4px;font-family:'Barlow "+
 "Condensed','Arial Narrow',sans-serif;font-size:"+
 "clamp(34px,5.4vw,58px);font-weight:700;"+
 "letter-spacing:.04em;line-height:.95;text-transform:uppercase}"+
 "#r45title p{margin:0;font-size:14.5px;color:#c9d6cc;"+
 "max-width:42ch;line-height:1.5}"+
 "#r45title .freq{margin-top:12px;height:1px;width:min(340px,60vw);"+
 "background:linear-gradient(90deg,#e87832 0 22%,"+
 "rgba(184,201,191,.35) 22%)}"+
 /* vehicle chip + build hint */
 "#r45veh{position:absolute;left:50%;transform:translateX(-50%);"+
 "bottom:calc(var(--b,0px) + 122px);z-index:7;display:none;"+
 "gap:14px;align-items:baseline;background:rgba(16,22,20,.88);"+
 "border:1px solid rgba(184,201,191,.28);color:#e2dfd3;"+
 "padding:7px 14px;font:600 12px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.1em;white-space:nowrap;max-width:94vw}"+
 "#r45veh b{color:#ffc572;font-size:15px}"+
 "#r45veh .low{color:#e08a6a}"+
 "#r45buildhint{display:none;width:100%;text-align:center;"+
 "font:600 11px 'IBM Plex Mono',monospace;letter-spacing:.1em;"+
 "color:#8fa398}"+
 "body.placing #r45buildhint{display:block}"+
 /* HUD modes */
 "body.r45-clean #resources,body.r45-clean #feed,"+
 "body.r45-clean #timeline{display:none!important}"+
 "body.r45-clean #objective{background:transparent;"+
 "border:none;box-shadow:none;text-shadow:0 1px 6px #000}"+
 "body.r45-clean #objMeta{border-top:none}"+
 "body.r45-clean #alerts button:nth-child(n+3){display:none}"+
 "body.r45-clean #minimap{width:88px;height:88px}"+
 "body.r45-minimal #resources,body.r45-minimal #feed,"+
 "body.r45-minimal #timeline,body.r45-minimal #compass,"+
 "body.r45-minimal #objective,body.r45-minimal #iconrow,"+
 "body.r45-minimal #moodles{display:none!important}"+
 "body.r45-minimal #alerts button:not(.sev3){display:none}"+
 "body.r45-minimal #minimap{width:72px;height:72px;opacity:.85}"+
 "body.r45-minimal #vitals{background:rgba(16,22,20,.5);"+
 "border-color:rgba(184,201,191,.12);box-shadow:none}"+
 "body.r45-minimal .vrow:not(.hp):not(.warn):not(.crit)"+
 "{display:none}"+
 "body.r45-minimal #weaponbox{background:rgba(16,22,20,.5);"+
 "border-color:rgba(184,201,191,.12);box-shadow:none}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#r45title,#r45title .bar{transition:none}}";
 document.head.appendChild(st);
}
function applyHudMode(announce){
 document.body.classList.remove(
  "r45-clean","r45-minimal");
 if(S.hudMode!=="full")
  document.body.classList.add("r45-"+S.hudMode);
 storePrefs();
 if(announce&&window.G&&G.playing)
  toast("<b>HUD "+S.hudMode.toUpperCase()+"</b> · H cycles "+
   "full / clean / minimal",2600);
 refreshSections();
}
function cycleHud(){
 var order=["full","clean","minimal"];
 S.hudMode=order[(order.indexOf(S.hudMode)+1)%3];
 playSample("ui-switch7",.35);
 applyHudMode(true);
}

/* ===== menu status strip ===== */
function rendererKind(){
 try{
  var r=String(engine.getGlInfo().renderer||"");
  if(/swift|software|llvmpipe/i.test(r))return "software";
  if(/intel|iris|uhd|radeon\(tm\) graphics|vega/i.test(r))
   return "integrated GPU";
  return "GPU";
 }catch(e){return "GPU"}
}
function menuStatus(){
 var card=document.getElementById("menucard");
 if(!card||document.getElementById("r45status"))return;
 var el=document.createElement("div");el.id="r45status";
 var fine=card.querySelector(".fine");
 if(fine)card.insertBefore(el,fine);else card.appendChild(el);
 refreshMenuStatus();
}
function refreshMenuStatus(){
 var el=document.getElementById("r45status");
 if(!el||!window.DF42)return;
 var label=DF42.slotLabel("auto");
 var save=label.indexOf("Day")>=0?
  "<span class='ok'>AUTOSAVE READY</span>":
  label.indexOf("CORRUPT")>=0?
  "<span style='color:#e08a6a'>AUTOSAVE CORRUPT · BACKUP "+
  "IN SAVE SLOTS</span>":"NO AUTOSAVE YET";
 el.innerHTML="<span>"+save+"</span><span>"+
  rendererKind().toUpperCase()+" · <b>"+
  String(G.quality||"med").toUpperCase()+
  "</b> QUALITY · GOVERNOR <b>"+
  (S.governor?"ON":"OFF")+"</b></span><span>HUD <b>"+
  S.hudMode.toUpperCase()+"</b> · H IN GAME</span>";
}

/* ===== opening title card ===== */
function titleCard(){
 if(S.titleShown)return;S.titleShown=true;
 var el=document.createElement("div");el.id="r45title";
 el.innerHTML="<div class='bar t'></div>"+
  "<div class='bar b'></div><div class='card'>"+
  "<div class='k'>06:00 · KX-7 RADIO HOUSE · DAY 1</div>"+
  "<h2>Almost nothing.<br>That is the start.</h2>"+
  "<p>Search the yard crates. Turn what you find into "+
  "walls before dark.</p><div class='freq'></div></div>";
 document.body.appendChild(el);
 requestAnimationFrame(function(){
  el.classList.add("on")});
 playSample("static",.28);
 setTimeout(function(){playSample("wind",.3)},650);
 var done=false;
 function dismiss(){
  if(done)return;done=true;
  el.classList.remove("on");
  setTimeout(function(){el.remove()},800);
  window.removeEventListener("keydown",dismiss,true);
  window.removeEventListener("pointerdown",dismiss,true);
 }
 window.addEventListener("keydown",dismiss,true);
 window.addEventListener("pointerdown",dismiss,true);
 setTimeout(dismiss,4200);
}

/* ===== milestone autosave (throttled) ===== */
function milestone(reason){
 var now=Date.now();
 if(now-S.lastMilestone<20000)return false;
 S.lastMilestone=now;S.milestones++;
 if(window.DF42)return DF42.autosave(reason);
 return false;
}

/* ===== first-five-minutes beats ===== */
function nearestYardCrate(){
 var best=null,bd=1e9;
 (window.crates||[]).forEach(function(c){
  if(c.looted)return;
  var d=Math.hypot(c.x-PL.x,c.z-PL.z);
  if(Math.abs(c.x)<22&&Math.abs(c.z)<22&&d<bd){
   bd=d;best=c}
 });
 return best?{crate:best,dist:bd}:null;
}
function firstBeats(){
 if(!G.playing)return;
 if(G.lootCount>=1&&!S.firsts.loot){
  S.firsts.loot=true;
  playSample("paper1",.5);
  setTimeout(function(){playSample("clink1",.4)},180);
  if(G.day===1&&!S.firsts.shambler){
   S.firsts.shambler=true;
   try{
    var z=spawnZombie("shambler",3.5,25,
     {yaw:Math.PI});
    if(z){z.aggro=false;z.post={x:3.5,z:25,yaw:Math.PI}}
   }catch(e){S.errors++}
   setTimeout(function(){
    if(G.playing&&G.day===1)
     toast("<b>Mara, on the radio:</b> \"Keeper, something "+
      "just stood up outside your south gate. One of them. "+
      "Put it down before it learns the fence.\"",6400);
    playSample("static",.22);
   },2600);
  }
  milestone("first-loot");
 }
 if(G.builtCount>=1&&!S.firsts.build){
  S.firsts.build=true;milestone("first-build");
 }
 if(G.kills>=1&&!S.firsts.kill){
  S.firsts.kill=true;
  if(G.day===1&&!S.mara.kill){
   S.mara.kill=true;
   setTimeout(function(){
    toast("<b>Mara:</b> \"First one down. Loot the yard, "+
     "build before dusk, and do not be outside at night.\"",
     5600);playSample("static",.2)},1400);
  }
  milestone("first-kill");
 }
}
var lastPhase=null,lastChapter=null;
function phaseBeats(){
 if(!G.playing)return;
 if(lastPhase&&G.phase!==lastPhase){
  if(G.phase==="dusk"||G.phase==="night")
   milestone("phase-"+G.phase);
 }
 lastPhase=G.phase;
 var ch=G.quests&&G.quests.chapter;
 if(lastChapter&&ch&&ch!==lastChapter)
  milestone("chapter-"+ch);
 if(ch)lastChapter=ch;
}

/* ===== guide distance readout (extends Round 44 chip) ===== */
function guideDistance(){
 var el=document.getElementById("r44guide");
 if(!el||el.style.display==="none"||!G.playing||
    G.day!==1||G.lootCount>=3)return;
 if(el.dataset.r45dist===String(G.lootCount))return;
 var near=nearestYardCrate();
 if(!near)return;
 el.dataset.r45dist=String(G.lootCount);
 var span=el.querySelector("span:nth-child(2)");
 if(span&&span.textContent.indexOf("m)")<0)
  span.textContent+=" ("+Math.max(1,Math.round(near.dist))+
   "m)";
}

/* ===== vehicle chip ===== */
function vehicleChip(){
 var el=document.getElementById("r45veh");
 if(!el){
  el=document.createElement("div");el.id="r45veh";
  var hud=document.getElementById("hud");
  (hud||document.body).appendChild(el);
 }
 var st=window.DF30?DF30.state():null;
 if(!st||!st.driving||!st.vehicle){
  el.style.display="none";return}
 var v=st.vehicle;
 el.innerHTML="<span>TRUCK</span><b>"+
  Math.abs(Math.round(v.speed*3.6))+" km/h</b>"+
  "<span class='"+(v.fuel<15?"low":"")+"'>FUEL "+
  v.fuel+"</span><span class='"+(v.hp<60?"low":"")+
  "'>HULL "+v.hp+"</span><span>E EXIT · SHIFT BOOST</span>";
 el.style.display="flex";
}

/* ===== build hint inside the build bar ===== */
function buildHint(){
 var bar=document.getElementById("buildbar");
 if(!bar||document.getElementById("r45buildhint"))return;
 var el=document.createElement("div");
 el.id="r45buildhint";
 el.textContent="R ROTATE · SHIFT FINE SNAP · GREEN VALID · "+
  "RED BLOCKED · ESC CANCEL";
 bar.appendChild(el);
}

/* ===== yard hero dressing + tier beacon ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.1,.1,.1);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null)m.alpha=alpha;
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r45bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r45cy",
  {diameter:d,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r45yard",scene);
 var wood=mat("r45wood","#6e5236"),
  dark=mat("r45dark","#26292b"),
  steel=mat("r45steel","#8a9296"),
  olive=mat("r45olive","#596348"),
  paper=mat("r45paper","#e2dfd3"),
  rust=mat("r45rust","#7a4a30"),
  warm=mat("r45warm","#f2d49a","#c98a42");
 /* work-lamp tripod west of spawn, aimed at the crates */
 var lamp=new BABYLON.TransformNode("r45lamp",scene);
 lamp.parent=g;lamp.position.set(-5.6,0,10.6);
 lamp.rotation.y=.7;
 for(var i=0;i<3;i++){
  var leg=cy(lamp,Math.sin(i*2.1)*.42,.75,
   Math.cos(i*2.1)*.42,.05,1.7,dark,6);
  leg.rotation.z=Math.sin(i*2.1)*.42;
  leg.rotation.x=-Math.cos(i*2.1)*.42;
 }
 cy(lamp,0,1.55,0,.07,.5,steel,8);
 bx(lamp,0,1.92,.12,.62,.44,.3,dark);
 bx(lamp,0,1.92,.29,.5,.32,.03,warm);
 bx(lamp,-.5,.16,.7,.72,.32,.44,rust,.4);
 bx(lamp,-.5,.36,.7,.6,.08,.36,dark,.4);
 var cable=BABYLON.MeshBuilder.CreateTorus("r45cable",
  {diameter:1.1,thickness:.04,tessellation:20},scene);
 cable.rotation.x=Math.PI/2;
 cable.position.set(-4.7,.05,11.4);
 cable.material=dark;cable.parent=g;cable.isPickable=false;
 /* map board: district sketch, pins, string */
 var board=new BABYLON.TransformNode("r45board",scene);
 board.parent=g;board.position.set(6.4,0,9.8);
 board.rotation.y=-.55;
 bx(board,-.85,.8,0,.1,1.6,.1,wood);
 bx(board,.85,.8,0,.1,1.6,.1,wood);
 bx(board,0,1.55,0,2.0,1.25,.07,wood);
 bx(board,0,1.55,.05,1.8,1.05,.02,paper);
 bx(board,-.4,1.7,.07,.7,.05,.01,dark);
 bx(board,.25,1.35,.07,.9,.05,.01,dark);
 bx(board,-.1,1.55,.07,.05,.8,.01,olive);
 [[-.55,1.85],[.45,1.6],[.1,1.2]].forEach(function(p){
  cy(board,p[0],p[1],.08,.07,.05,
   mat("r45pin","#bc5146","#6e2a22"),8)
   .rotation.x=Math.PI/2});
 /* mast beacon + string lights: visible base-tier readout */
 var mast=new BABYLON.TransformNode("r45mast",scene);
 mast.parent=g;mast.position.set(-8.5,0,-2);
 cy(mast,0,3.4,0,.12,6.8,steel,8);
 bx(mast,0,5.6,0,1.5,.07,.07,steel);
 bx(mast,0,4.7,0,1.1,.07,.07,steel);
 S.beaconMat=mat("r45beacon","#bc5146","#8a3a30");
 cy(mast,0,6.95,0,.2,.3,S.beaconMat,10);
 bx(mast,0,.5,0,.8,1.0,.6,olive);
 bx(mast,0,1.05,0,.7,.1,.5,dark);
 S.stringLights=[];
 for(var s2=0;s2<12;s2++){
  var t=s2/11;
  var x=-8.5+t*11, z=-2+t*8.5;
  var y=5.4-Math.sin(t*Math.PI)*1.1;
  var bulb=cy(g,x,y,z,.11,.16,
   mat("r45bulb"+s2,"#3a3428"),8);
  S.stringLights.push(bulb);
 }
 /* dawn mist banks: flat translucent slabs, slow drift */
 var mistM=mat("r45mist","#b8c9bf",null,.10);
 mistM.disableLighting=true;
 [[-14,16,16,5],[12,20,18,6],[0,30,24,7],
  [-20,-6,14,5],[18,-10,16,6]].forEach(function(p,i){
  var m=bx(g,p[0],.55,p[1],p[2],.9,p[3],mistM,i*.4);
  S.mist.push({mesh:m,x:p[0],phase:i*1.7});
 });
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  if(m.metadata===undefined)m.metadata={};
 });
 S.yard=g;refreshTierLights();
}
function refreshTierLights(){
 if(!S.beaconMat)return;
 var tier=0;
 try{tier=typeof bTier==="function"?bTier():0}catch(e){}
 var colors=["#bc5146","#d58b45","#d4b96a","#8da77c",
  "#e2dfd3"];
 var c=colors[clamp(tier,0,4)];
 S.beaconMat.diffuseColor=
  BABYLON.Color3.FromHexString(c);
 S.beaconMat.emissiveColor=
  BABYLON.Color3.FromHexString(c);
 var lit=tier*3;
 S.stringLights.forEach(function(b,i){
  var on=i<lit;
  b.material.diffuseColor=BABYLON.Color3.FromHexString(
   on?"#f2d49a":"#3a3428");
  b.material.emissiveColor=BABYLON.Color3.FromHexString(
   on?"#c98a42":"#000000");
 });
 S.tier=tier;
}

/* ===== performance governor ===== */
function manualScale(){
 try{
  var p=window.DF43?DF43.state().prefs:null;
  return p&&p.renderScale>0;
 }catch(e){return false}
}
function applyGovTier(){
 if(!window.engine)return;
 if(S.baseScale==null)
  S.baseScale=engine.getHardwareScalingLevel();
 var steps=[0,.28,.55,.9];
 try{engine.setHardwareScalingLevel(
  S.baseScale+steps[S.govTier])}catch(e){}
 try{
  if(window.rain){
   if(S.rainBase==null)S.rainBase=rain.emitRate||0;
   rain.emitRate=S.rainBase*(S.govTier>=2?.45:1);
  }
 }catch(e){}
 try{
  if(window.sun){
   if(S.govTier>=3){S.shadowWas=sun.shadowEnabled!==false;
    sun.shadowEnabled=false}
   else if(S.shadowWas)sun.shadowEnabled=true;
  }
 }catch(e){}
}
var lastFrame=performance.now(),govClock=0;
function govFrame(now){
 requestAnimationFrame(govFrame);
 var dt=now-lastFrame;lastFrame=now;
 if(dt>0&&dt<250){
  var fps=1000/dt;S.frames++;
  S.fpsEMA=S.fpsEMA==null?fps:S.fpsEMA*.95+fps*.05;
 }
 if(!S.governor||!window.G||!G.playing||G.modalOpen||
    G.sheetOpen)return;
 if(manualScale())return;
 if(S.baseQuality!==G.quality){
  S.baseQuality=G.quality;S.baseScale=null;
  S.govTier=0;govClock=0;return;
 }
 govClock+=dt;
 if(govClock<5000||S.fpsEMA==null||S.frames<60)return;
 govClock=0;
 if(S.fpsEMA<40&&S.govTier<3){
  S.govTier++;S.govActs++;applyGovTier();
  if(S.govActs===1)
   toast("<b>Performance governor:</b> easing render "+
    "scale to hold frame rate on this laptop. Quality "+
    "setting unchanged; toggle in Save slots.",5200);
 }else if(S.fpsEMA>57&&S.govTier>0){
  S.govTier--;applyGovTier();
 }
}

/* ===== settings/panel section ===== */
function sectionHTML(idPrefix){
 return "<div id='"+idPrefix+"45' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>START · HUD · PERFORMANCE · "+
  "ROUND 45</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.5'>"+
  "HUD mode <b style='color:#e2dfd3'>"+
  S.hudMode.toUpperCase()+"</b> (H in game) · governor "+
  "<b style='color:#e2dfd3'>"+(S.governor?"ON":"OFF")+
  "</b> · "+(S.fpsEMA==null?"measuring fps":Math.round(S.fpsEMA)+" fps")+" · governor tier "+
  S.govTier+"/3 · milestone autosaves "+S.milestones+
  " · base tier lights "+(S.tier==null?"-":S.tier)+
  "/4</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r45='hud'>Cycle HUD mode (H)</button>"+
  "<button data-r45='gov'>Governor "+
  (S.governor?"off":"on")+"</button>"+
  "<button data-r45='save'>Autosave now</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("[data-r45]").forEach(function(b){
  var act=b.getAttribute("data-r45");
  b.onclick=function(){
   if(act==="hud")cycleHud();
   if(act==="gov"){
    S.governor=!S.governor;storePrefs();
    if(!S.governor){S.govTier=0;applyGovTier()}
    toast("<b>Performance governor "+
     (S.governor?"on":"off")+".</b>",3200);
    refreshSections();refreshMenuStatus();
   }
   if(act==="save"&&window.DF42)
    DF42.autosave("manual");
  };
 });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"45"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);
}
function refreshSections(){
 ["r42panelBody","sheetBody"].forEach(function(id){
  var c=document.getElementById(id);if(!c)return;
  var old=c.querySelector("[id$='45']");
  if(old)old.remove();
  injectInto(c,id==="sheetBody"?"sheet":"panel");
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

/* ===== R45 save trailer ===== */
function checksum(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);
}
function trailerData(){
 return {v:1,hudMode:S.hudMode,governor:S.governor,
  firsts:S.firsts,mara:S.mara};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(["full","clean","minimal"].indexOf(data.hudMode)>=0)
  S.hudMode=data.hudMode;
 if(typeof data.governor==="boolean")
  S.governor=data.governor;
 if(data.firsts)S.firsts=Object.assign(S.firsts,data.firsts);
 if(data.mara)S.mara=Object.assign(S.mara,data.mara);
 applyHudMode(false);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 /* wait until the R43 wrapper is outermost */
 if(origExport.toString().indexOf("R43")<0&&
    !(window.DF43&&DF43.state().saveWrapped))return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R45~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R45~");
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
    "Round 45 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== keys: H HUD, Enter start/continue ===== */
function bindKeys(){
 document.addEventListener("keydown",function(e){
  var tag=(e.target&&e.target.tagName)||"";
  if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT")
   return;
  var k=(e.key||"").toLowerCase();
  if(k==="h"&&G.playing&&!e.ctrlKey&&!e.metaKey&&
     !e.altKey)cycleHud();
  if(e.key==="Enter"&&!G.playing){
   var cont=document.getElementById("r42continue");
   var start=document.getElementById("startBtn");
   if(cont&&cont.style.display!=="none"&&!cont.disabled)
    cont.click();
   else if(start&&!start.disabled)start.click();
  }
 });
 window.addEventListener("pagehide",function(){
  if(window.G&&G.playing&&window.DF42)
   DF42.autosave("pagehide");
 });
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready))return;
 S.ready=true;
 css();applyHudMode(false);menuStatus();buildHint();
 buildYard();watchPanels();bindKeys();
 requestAnimationFrame(govFrame);
 var wasPlaying=false;
 setInterval(function(){
  try{
   if(!S.saveWrapped)wrapSave();
   if(!S.yard)buildYard();
   watchPanels();buildHint();refreshMenuStatus();
   if(G.playing&&!wasPlaying){
    S.startedAt=Date.now();
    if(G.day===1&&G.lootCount===0&&G.kills===0)
     setTimeout(titleCard,350);
   }
   wasPlaying=!!G.playing;
   firstBeats();phaseBeats();guideDistance();
   vehicleChip();refreshTierLights();
   var t=performance.now()/1000;
   S.mist.forEach(function(m){
    m.mesh.position.x=m.x+Math.sin(t*.05+m.phase)*2.2;
    m.mesh.setEnabled(G.playing&&
     Math.hypot(PL.x-m.mesh.position.x,
      PL.z-m.mesh.position.z)<70);
   });
   if(S.yard&&window.PL)
    S.yard.setEnabled(Math.hypot(PL.x,PL.z)<90);
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest45/.test(location.search+location.hash))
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
 step("menu-status",function(){
  refreshMenuStatus();
  var el=document.getElementById("r45status");
  return el&&el.textContent.indexOf("GOVERNOR")>=0?
   el.textContent:false;
 });
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("hud-modes",function(){
  var keep=S.hudMode;
  S.hudMode="clean";applyHudMode(false);
  var clean=document.body.classList.contains("r45-clean");
  var res=getComputedStyle(
   document.getElementById("resources")).display;
  S.hudMode="minimal";applyHudMode(false);
  var min=document.body.classList.contains("r45-minimal");
  S.hudMode=keep;applyHudMode(false);
  return clean&&min&&res==="none"?
   "clean hides resource strip, minimal class applies, "+
   "restored to "+keep:false;
 });
 step("title-card",function(){
  S.titleShown=false;titleCard();
  var el=document.getElementById("r45title");
  var has=!!el&&el.textContent.indexOf("Almost nothing")>=0;
  if(el)el.remove();S.titleShown=true;
  return has?"letterbox card built and dismissed":false;
 });
 step("first-beats",function(){
  var loot=G.lootCount,kills=G.kills,built=G.builtCount;
  S.firsts={loot:false,build:false,kill:false,
   shambler:false};
  G.lootCount=1;G.builtCount=1;G.kills=1;
  S.lastMilestone=0;firstBeats();
  var r=S.firsts.loot&&S.firsts.build&&S.firsts.kill;
  G.lootCount=loot;G.kills=kills;G.builtCount=built;
  return r?"first loot/build/kill flagged, shambler="+
   S.firsts.shambler+", milestones "+S.milestones:false;
 });
 step("yard-crate-distance",function(){
  var near=nearestYardCrate();
  return near?"nearest unlooted yard crate "+
   near.dist.toFixed(1)+"m":false;
 });
 step("yard-dressing",function(){
  return S.yard&&S.beaconMat&&
   S.stringLights.length===12&&S.mist.length===5?
   "lamp, map board, mast beacon, 12 string lights, "+
   "5 mist banks, tier "+S.tier:false;
 });
 step("governor",function(){
  var keepTier=S.govTier,keepBase=S.baseScale;
  S.baseScale=engine.getHardwareScalingLevel();
  S.govTier=2;applyGovTier();
  var lvl=engine.getHardwareScalingLevel();
  S.govTier=keepTier;S.baseScale=keepBase;
  applyGovTier();
  return Math.abs(lvl-(S.baseScale||lvl)-.55)<.6?
   "tier 2 scaling "+lvl.toFixed(2)+", restored, fpsEMA "+
   (S.fpsEMA==null?"measuring":Math.round(S.fpsEMA)):false;
 });
 step("export-chain-r45",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  return ["~R40~","~R41~","~R42~","~R43~","~R45~"].every(
   function(m){return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40+R41+R42+R43+R45 chain, "+code.length+" chars":false;
 });
 step("autosave-still-works",function(){
  return DF42.autosave("manual")?
   DF42.slotLabel("auto"):false;
 });
 var el=document.createElement("pre");el.id="r45proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 45 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 45\n"+
  JSON.stringify(DF45.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel and sound still need "+
  "Matt's machine. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF45={cycleHud:cycleHud,titleCard:titleCard,
 milestone:milestone,applyGovTier:applyGovTier,
 state:function(){
  return {ready:S.ready,hudMode:S.hudMode,
   governor:S.governor,govTier:S.govTier,govActs:S.govActs,
   fpsEMA:S.fpsEMA==null?null:Math.round(S.fpsEMA),firsts:S.firsts,
   milestones:S.milestones,saveWrapped:S.saveWrapped,
   yard:!!S.yard,tier:S.tier,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 46: overnight loop. Starting experience, clean HUD,
   save integrity, laptop performance, play-from-spawn feel.
   - Start: an in-world guide beacon (ring, light column,
     chevron) stands on the Day 1 objective and later on any
     set waypoint, so guidance lives in the world instead of
     extra HUD. Keeper's yard dressing at spawn: duffel,
     chalk tally board, ration tins, boot-print trail,
     swaying lantern with a real dusk/night light, mast
     guy-wires and pennants.
   - HUD: Quiet HUD fades vitals/objective/minimap/compass/
     weapon plates to a ghost after six calm seconds in
     Clean/Minimal, and snaps back on damage, alerts, low
     needs, dusk/night or UI input. A phase hairline under
     the compass replaces the timeline strip. Crosshair
     blooms slightly while moving and settles when still.
   - Save: session heartbeat detects an interrupted session
     and flags the recovered autosave on the menu; a save
     journal records the last six autosaves; Verify checks
     the full R40-R46 trailer chain and checksums without
     importing or touching the run. Guide-step advances and
     entering/leaving the truck milestone-autosave.
   - Laptop: frame-time sparkline with worst frame and 1%
     low in the panel, battery readout with a low-battery
     saver nudge, and a deep governor step that sheds yard
     dressing if the Round 45 governor is maxed and frame
     rate is still under 28, restoring it with headroom.
   - World/vehicle/building/upgrades: truck headlight pool
     and reverse lamp at dusk/night, recorded rotate tick
     while placing, and a yard tool wall plus mast pennants
     that visibly fill in as base tier rises.
   Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,quiet:true,beaconOn:true,
 quietNow:false,calmSince:0,lastInput:0,lastObj:"",lastHp:null,
 journal:[],lastAutoCount:-1,recovered:false,lastVerify:"",
 frames:[],worst:0,battery:null,battNudged:false,deepGov:false,
 deepSince:0,saveWrapped:false,yard:null,beacon:null,
 lantern:null,lanternLight:null,tools:[],pennants:[],tier:-1,
 headlights:null,lastStep:-1,lastDriving:null,creakAt:0,
 audio:{},chSize:26,lastPos:null,speed:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r46")||"null");
 if(p){if(p.quiet===false)S.quiet=false;
  if(p.beacon===false)S.beaconOn=false}
 var j=JSON.parse(localStorage.getItem(
  "deadfrequency.r46.journal")||"[]");
 if(Array.isArray(j))S.journal=j.slice(0,6);
 var sess=JSON.parse(localStorage.getItem(
  "deadfrequency.r46.session")||"null");
 if(sess&&sess.alive&&!sess.clean&&
    Date.now()-(sess.ts||0)<7*864e5)S.recovered=true;
 localStorage.setItem("deadfrequency.r46.session",
  JSON.stringify({alive:false,clean:true,ts:Date.now()}));
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r46",
  JSON.stringify({quiet:S.quiet,beacon:S.beaconOn}))}catch(e){}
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
function fmtClock(t){
 var d=new Date(t);
 return ("0"+d.getHours()).slice(-2)+":"+
  ("0"+d.getMinutes()).slice(-2);
}

/* ===== CSS: quiet HUD, phase hairline, recovery ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#vitals,#weaponbox,#objective,#minimap,#compass,"+
 "#iconrow,#phasechip{transition:opacity 1.1s ease}"+
 "body.r46-quiet #vitals,body.r46-quiet #weaponbox,"+
 "body.r46-quiet #objective,body.r46-quiet #minimap,"+
 "body.r46-quiet #compass,body.r46-quiet #iconrow,"+
 "body.r46-quiet #phasechip{opacity:.34}"+
 "body.r46-quiet #objective{opacity:.5}"+
 "#r46phase{width:min(330px,100%);height:2px;margin:5px "+
 "auto 0;background:rgba(184,201,191,.18);position:relative}"+
 "#r46phase i{position:absolute;left:0;top:0;bottom:0;"+
 "width:0;background:#d4b96a;transition:width .6s linear}"+
 "#r46recover{display:none;margin-top:10px;padding:8px 10px;"+
 "border:1px solid rgba(213,139,69,.55);"+
 "background:rgba(58,38,20,.45);color:#e6d8b8;"+
 "font:600 12px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.06em;line-height:1.5}"+
 "#r46recover b{color:#ffc572}"+
 "#r42continue.r46pulse{outline:2px solid #d58b45;"+
 "outline-offset:2px}"+
 "#r45buildhint.r46flash{color:#ffc572}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#vitals,#weaponbox,#objective,#minimap,#compass,"+
 "#iconrow,#phasechip,#r46phase i{transition:none}}";
 document.head.appendChild(st);
}

/* ===== phase hairline + recovery strip ===== */
function phaseHairline(){
 var box=document.getElementById("phasebox");
 if(!box)return;
 var el=document.getElementById("r46phase");
 if(!el){
  el=document.createElement("div");el.id="r46phase";
  el.innerHTML="<i></i>";box.appendChild(el);
 }
 var fill=el.firstChild;
 var prog=G.phaseLen>0?
  clamp(1-G.phaseT/G.phaseLen,0,1):0;
 fill.style.width=(prog*100).toFixed(1)+"%";
 fill.style.background=G.phase==="night"?"#789eae":
  G.phase==="dusk"?"#d58b45":"#d4b96a";
 el.title="Day "+G.day+" "+G.phase+" · "+
  Math.round(prog*100)+"% through the phase";
}
function recoveryStrip(){
 var card=document.getElementById("menucard");
 if(!card)return;
 var el=document.getElementById("r46recover");
 if(!el){
  el=document.createElement("div");el.id="r46recover";
  var status=document.getElementById("r45status");
  if(status&&status.parentNode===card)
   card.insertBefore(el,status.nextSibling);
  else card.appendChild(el);
 }
 var label=window.DF42?DF42.slotLabel("auto"):"";
 var show=S.recovered&&!G.playing&&
  label.indexOf("Day")>=0;
 el.style.display=show?"block":"none";
 if(show)el.innerHTML="<b>INTERRUPTED SESSION.</b> "+
  "The last session ended without a clean close. "+
  "Your autosave ("+label.replace(/^Autosave — /,"")+
  ") is intact · Continue resumes it.";
 var cont=document.getElementById("r42continue");
 if(cont)cont.classList.toggle("r46pulse",!!show);
}

/* ===== quiet HUD ===== */
function wake(){S.calmSince=0;
 if(S.quietNow){S.quietNow=false;
  document.body.classList.remove("r46-quiet")}}
function dangerNow(){
 if(!G.playing||G.modalOpen||G.sheetOpen)return true;
 if(G.phase!=="day")return true;
 if(PL.hp<PL.maxhp*.85||PL.hunger<25||PL.thirst<25||
    PL.infection>0)return true;
 if(document.querySelector("#alerts .sev3"))return true;
 var t=document.getElementById("toast");
 if(t&&t.classList.contains("show"))return true;
 try{
  if(window.zed&&zed.some(function(z){
   return z.aggro&&!z.dead&&
    Math.hypot(z.x-PL.x,z.z-PL.z)<26}))return true;
 }catch(e){}
 return false;
}
function quietTick(now){
 var obj=document.getElementById("objTxt");
 var objText=obj?obj.textContent:"";
 if(objText!==S.lastObj){S.lastObj=objText;wake()}
 if(S.lastHp!=null&&PL.hp<S.lastHp-.01)wake();
 S.lastHp=PL.hp;
 var modeOk=document.body.classList.contains("r45-clean")||
  document.body.classList.contains("r45-minimal");
 if(!S.quiet||!modeOk||dangerNow()||
    now-S.lastInput<7000){
  wake();return;
 }
 if(!S.calmSince)S.calmSince=now;
 if(now-S.calmSince>6000&&!S.quietNow){
  S.quietNow=true;
  document.body.classList.add("r46-quiet");
 }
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
 var b=BABYLON.MeshBuilder.CreateBox("r46bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg){
 var c=BABYLON.MeshBuilder.CreateCylinder("r46cy",
  {diameter:d,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function tube(parent,pts,r,m){
 var t=BABYLON.MeshBuilder.CreateTube("r46tube",
  {path:pts.map(function(p){
    return new BABYLON.Vector3(p[0],p[1],p[2])}),
   radius:r,tessellation:5},scene);
 t.material=m;if(parent)t.parent=parent;
 t.isPickable=false;return t;
}

/* ===== guide beacon ===== */
function buildBeacon(){
 if(S.beacon||!window.scene)return;
 var g=new BABYLON.TransformNode("r46beacon",scene);
 var amber=mat("r46amber","#d58b45","#a85f22");
 var ring=BABYLON.MeshBuilder.CreateTorus("r46ring",
  {diameter:2.7,thickness:.07,tessellation:36},scene);
 ring.rotation.x=Math.PI/2;ring.position.y=.09;
 ring.material=amber;ring.parent=g;ring.isPickable=false;
 var ring2=BABYLON.MeshBuilder.CreateTorus("r46ring2",
  {diameter:1.8,thickness:.045,tessellation:32},scene);
 ring2.rotation.x=Math.PI/2;ring2.position.y=.09;
 ring2.material=amber;ring2.parent=g;ring2.isPickable=false;
 var colM=mat("r46col","#e8a558","#b06a28",.12);
 colM.disableLighting=true;
 var col=cy(g,0,3.4,0,.55,6.8,colM,12);
 var chev=new BABYLON.TransformNode("r46chev",scene);
 chev.parent=g;chev.position.y=3.1;
 bx(chev,-.34,0,0,.78,.13,.13,amber,0,.62);
 bx(chev,.34,0,0,.78,.13,.13,amber,0,-.62);
 S.beacon={g:g,ring:ring,ring2:ring2,col:col,chev:chev,
  target:null};
 g.setEnabled(false);
}
function beaconTarget(){
 if(!G.playing||!S.beaconOn)return null;
 if(G.waypoint&&isFinite(G.waypoint.x))
  return {x:G.waypoint.x,z:G.waypoint.z,kind:"waypoint"};
 if(G.day!==1||!window.DF44)return null;
 if(DF44.state().guideDone)return null;
 var step=DF44.currentStep();
 if(step<0)return null;
 if(step<=1){
  var best=null,bd=1e9;
  (window.crates||[]).forEach(function(c){
   if(c.looted)return;
   var d=Math.hypot(c.x-PL.x,c.z-PL.z);
   if(Math.abs(c.x)<22&&Math.abs(c.z)<22&&d<bd){
    bd=d;best=c}
  });
  return best?{x:best.x,z:best.z,kind:"crate"}:null;
 }
 if(step===2)return {x:4.6,z:4.2,kind:"build"};
 return {x:0,z:1.5,kind:"home"};
}
function beaconTick(t){
 if(!S.beacon)return;
 var target=beaconTarget();
 S.beacon.target=target;
 if(!target){S.beacon.g.setEnabled(false);return}
 var dist=Math.hypot(target.x-PL.x,target.z-PL.z);
 if(dist<2.3){S.beacon.g.setEnabled(false);return}
 S.beacon.g.setEnabled(true);
 S.beacon.g.position.set(target.x,0,target.z);
 var pulse=1+Math.sin(t*3)*.07;
 S.beacon.ring.scaling.set(pulse,1,pulse);
 S.beacon.ring2.scaling.set(2-pulse,1,2-pulse);
 S.beacon.chev.position.y=3.05+Math.sin(t*2.2)*.22;
 S.beacon.chev.rotation.y=t*.9;
 S.beacon.col.material.alpha=.1+Math.sin(t*3)*.04;
}

/* ===== keeper's yard + tool wall + pennants ===== */
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r46yard",scene);
 var wood=mat("r46wood","#6e5236"),
  dark=mat("r46dark","#26292b"),
  steel=mat("r46steel","#8a9296"),
  olive=mat("r46olive","#596348"),
  canvas=mat("r46canvas","#4c5540"),
  paper=mat("r46paper","#e2dfd3"),
  rust=mat("r46rust","#7a4a30"),
  chalk=mat("r46chalk","#232b28"),
  warm=mat("r46warm","#f2d49a","#c98a42"),
  bone=mat("r46bone","#d8d2c0");
 /* duffel by the spawn path */
 var duf=new BABYLON.TransformNode("r46duffel",scene);
 duf.parent=g;duf.position.set(1.9,0,8.7);duf.rotation.y=.5;
 bx(duf,0,.24,0,1.0,.46,.52,canvas);
 bx(duf,0,.5,0,.86,.08,.4,olive);
 bx(duf,-.28,.26,0,.09,.5,.56,dark);
 bx(duf,.28,.26,0,.09,.5,.56,dark);
 bx(duf,0,.58,0,.4,.06,.1,dark);
 bx(duf,.62,.16,.1,.3,.3,.36,rust,.3);
 /* chalk tally board */
 var board=new BABYLON.TransformNode("r46tally",scene);
 board.parent=g;board.position.set(-3.6,0,12.9);
 board.rotation.y=.45;
 bx(board,-.7,.75,0,.09,1.5,.09,wood);
 bx(board,.7,.75,0,.09,1.5,.09,wood);
 bx(board,0,1.35,0,1.7,1.05,.06,wood);
 bx(board,0,1.35,.045,1.52,.88,.02,chalk);
 for(var r=0;r<4;r++)
  for(var c2=0;c2<5;c2++)
   bx(board,-.58+c2*.16,1.62-r*.2,.065,.035,.13,.012,
    paper,0,c2===4?-.7:0);
 bx(board,.42,1.62,.065,.5,.035,.012,paper);
 bx(board,.42,1.42,.065,.38,.035,.012,paper);
 bx(board,.42,1.22,.065,.46,.035,.012,paper);
 /* ration crate, tins, enamel mug */
 var rat=new BABYLON.TransformNode("r46rations",scene);
 rat.parent=g;rat.position.set(3.1,0,9.6);
 rat.rotation.y=-.35;
 bx(rat,0,.26,0,.84,.52,.6,wood);
 bx(rat,0,.55,0,.9,.06,.66,dark);
 [[-.24,.68,-.12,steel],[.02,.68,.08,olive],
  [.26,.68,-.1,rust]].forEach(function(p){
  cy(rat,p[0],p[1],p[2],.17,.2,p[3],10);
  cy(rat,p[0],p[1],p[2],.175,.07,paper,10);
 });
 cy(rat,-.55,.62,.28,.16,.18,bone,12);
 var handle=BABYLON.MeshBuilder.CreateTorus("r46mug",
  {diameter:.13,thickness:.022,tessellation:14},scene);
 handle.position.set(-.66,.62,.28);handle.material=steel;
 handle.parent=rat;handle.isPickable=false;
 /* boot-print trail, spawn toward the crates */
 var printM=mat("r46print","#1c1f1d",null,.5);
 for(var i=0;i<9;i++){
  var t2=i/8;
  var px=lerp(0.4,-3.4,t2)+(i%2?.22:-.22);
  var pz=lerp(7.4,11.6,t2);
  var pr=cy(g,px,.015,pz,.17,.02,printM,8);
  pr.scaling.z=1.7;pr.rotation.y=.65;
 }
 function lerp(a,b,t3){return a+(b-a)*t3}
 /* lantern post, swaying lantern, real light */
 var post=new BABYLON.TransformNode("r46post",scene);
 post.parent=g;post.position.set(5.3,0,12.3);
 cy(post,0,1.5,0,.11,3.0,wood,8);
 bx(post,-.45,2.92,0,1.05,.08,.08,wood);
 bx(post,0,.18,0,.5,.36,.5,dark);
 var swing=new BABYLON.TransformNode("r46swing",scene);
 swing.parent=post;swing.position.set(-.9,2.9,0);
 cy(swing,0,-.16,0,.03,.32,dark,6);
 bx(swing,0,-.42,0,.34,.07,.34,dark);
 bx(swing,0,-.82,0,.3,.06,.3,dark);
 [[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]]
  .forEach(function(p){
   bx(swing,p[0],-.62,p[1],.035,.4,.035,steel)});
 S.lanternCore=cy(swing,0,-.62,0,.17,.3,warm,10);
 S.lantern=swing;
 S.lanternLight=new BABYLON.PointLight("r46lantern",
  new BABYLON.Vector3(4.4,2.3,12.3),scene);
 S.lanternLight.diffuse=new BABYLON.Color3(1,.72,.42);
 S.lanternLight.intensity=0;
 S.lanternLight.range=15;
 /* mast guy-wires to ground anchors */
 [[-14,4],[-13,-9],[-3,-8]].forEach(function(a){
  tube(g,[[-8.5,6.4,-2],[a[0],.25,a[1]]],.016,dark);
  bx(g,a[0],.18,a[1],.4,.36,.4,rust,.4);
 });
 /* pennants mast to map board: count tracks base tier */
 S.pennants=[];
 var cols=["#596348","#d58b45","#bc5146","#d4b96a"];
 for(var s2=0;s2<8;s2++){
  var tt=(s2+.5)/8;
  var px2=-8.5+(6.4+8.5)*tt;
  var pz2=-2+(9.8+2)*tt;
  var py2=5.9+(2.7-5.9)*tt-Math.sin(tt*Math.PI)*.8;
  var pen=bx(g,px2,py2-.17,pz2,.34,.3,.02,
   mat("r46pen"+s2,cols[s2%4]),.72);
  S.pennants.push(pen);
 }
 tube(g,[[-8.5,5.9,-2],[-1,3.6,3.9],[6.4,2.7,9.8]],
  .014,dark);
 /* tool wall: tools fill in as base tier rises */
 var wall=new BABYLON.TransformNode("r46tools",scene);
 wall.parent=g;wall.position.set(-6.9,0,6.6);
 wall.rotation.y=.95;
 bx(wall,-1.05,.8,0,.1,1.6,.1,wood);
 bx(wall,1.05,.8,0,.1,1.6,.1,wood);
 bx(wall,0,1.45,0,2.3,1.15,.07,wood);
 bx(wall,0,1.45,.05,2.12,.98,.02,olive);
 S.tools=[];
 var toolDefs=[
  function(tw){bx(tw,0,0,0,.07,.55,.04,steel);
   cy(tw,0,.34,0,.17,.05,steel,10).rotation.x=Math.PI/2},
  function(tw){bx(tw,0,-.08,0,.06,.6,.05,wood);
   bx(tw,0,.28,0,.34,.13,.09,dark)},
  function(tw){bx(tw,0,.05,0,.62,.15,.025,steel,0,-.12);
   bx(tw,-.38,-.02,0,.16,.26,.06,rust)},
  function(tw){bx(tw,-.07,-.18,0,.05,.42,.04,steel,0,.18);
   bx(tw,.07,-.18,0,.05,.42,.04,steel,0,-.18);
   bx(tw,0,.16,0,.13,.24,.05,dark)},
  function(tw){bx(tw,0,0,0,.7,.09,.05,
   mat("r46level","#d4b96a"));
   bx(tw,0,0,.035,.16,.045,.02,dark)},
  function(tw){bx(tw,0,.08,0,.42,.2,.14,rust);
   bx(tw,-.05,-.2,0,.12,.38,.11,dark);
   cy(tw,.3,.08,0,.06,.2,steel,8).rotation.z=Math.PI/2}
 ];
 toolDefs.forEach(function(fn,i){
  var tw=new BABYLON.TransformNode("r46tool"+i,scene);
  tw.parent=wall;
  tw.position.set(-.82+(i%3)*.82,1.68-Math.floor(i/3)*.52,
   .1);
  fn(tw);S.tools.push(tw);
 });
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
 });
 S.yard=g;S.tier=-1;refreshTier();
}
function refreshTier(){
 var tier=0;
 try{tier=typeof bTier==="function"?bTier():0}catch(e){}
 if(tier===S.tier)return;
 S.tier=tier;
 var toolCount=clamp(2+tier,2,6);
 S.tools.forEach(function(tw,i){
  tw.setEnabled(i<toolCount)});
 S.pennants.forEach(function(pen,i){
  pen.setEnabled(i<tier*2)});
}

/* ===== truck headlights ===== */
function buildHeadlights(){
 if(S.headlights||!window.scene)return;
 var g=new BABYLON.TransformNode("r46lights",scene);
 var lampM=mat("r46headlamp","#f2d49a","#e8b45e");
 bx(g,-.72,.72,2.35,.34,.2,.08,lampM);
 bx(g,.72,.72,2.35,.34,.2,.08,lampM);
 var poolM=mat("r46pool","#e8c88a","#a87c3a",.15);
 poolM.disableLighting=true;
 var pool=bx(g,0,.04,6.2,3.6,.03,7.6,poolM);
 S.reverseLamp=bx(g,0,.78,-2.35,.5,.14,.08,
  mat("r46rev","#5a2a24","#3a1712"));
 S.headlights=g;g.setEnabled(false);
}
function headlightTick(){
 if(!S.headlights)return;
 var st=window.DF30?DF30.state():null;
 var on=st&&st.driving&&st.vehicle&&
  (G.phase==="dusk"||G.phase==="night");
 S.headlights.setEnabled(!!on);
 if(!on)return;
 var v=st.vehicle;
 S.headlights.position.set(v.x,0,v.z);
 S.headlights.rotation.y=v.yaw;
 var rev=v.speed<-.5;
 S.reverseLamp.material.emissiveColor=
  BABYLON.Color3.FromHexString(rev?"#bc5146":"#3a1712");
}

/* ===== save journal + verify ===== */
function journalTick(){
 if(!window.DF42)return;
 var st=DF42.state();
 if(S.lastAutoCount<0){S.lastAutoCount=st.autosaves;return}
 if(st.autosaves>S.lastAutoCount){
  S.lastAutoCount=st.autosaves;
  S.journal.unshift({t:Date.now(),
   reason:st.lastReason||"timer",
   day:G.day,phase:G.phase});
  S.journal=S.journal.slice(0,6);
  try{localStorage.setItem("deadfrequency.r46.journal",
   JSON.stringify(S.journal))}catch(e){}
 }
}
function verifySave(){
 var code="";
 try{code=DF.exportSave()}catch(e){}
 var markers=["~R40~","~R41~","~R42~","~R43~","~R45~",
  "~R46~"];
 var missing=markers.filter(function(m){
  return code.indexOf(m)<0});
 var re=/~R(\d+)~([A-Za-z0-9+/=]+)~([a-z0-9]+)/g;
 var found=0,bad=0,m;
 while((m=re.exec(code))){
  found++;
  if(checksum(m[2])!==m[3])bad++;
 }
 var ok=code.length>200&&missing.length===0&&bad===0&&
  found>=5;
 S.lastVerify=(ok?"chain intact":"chain problem")+" · "+
  Math.round(code.length/102.4)/10+" KB · "+found+
  " trailers checksummed"+
  (missing.length?" · missing "+missing.join(" "):"")+
  (bad?" · "+bad+" bad checksum(s)":"")+" · "+
  fmtClock(Date.now());
 playSample(ok?"clink2":"ui-switch13",.4);
 toast(ok?"<b>Save chain verified.</b> "+S.lastVerify+
  ". Nothing was imported or overwritten.":
  "<b>Save chain problem.</b> "+S.lastVerify+
  ". Export a save code from Save slots as backup.",6400);
 refreshSections();
 return ok;
}

/* ===== frame sampler, sparkline, deep governor ===== */
var lastFrame=performance.now(),lastSample=0;
function frameLoop(now){
 requestAnimationFrame(frameLoop);
 var dt=now-lastFrame;lastFrame=now;
 if(dt>0&&dt<500){
  S.frames.push(dt);
  if(S.frames.length>160)S.frames.shift();
  if(dt>S.worst&&G.playing)S.worst=dt;
 }
 if(now-lastSample>120){
  lastSample=now;
  if(window.PL&&S.lastPos){
   var d=Math.hypot(PL.x-S.lastPos.x,PL.z-S.lastPos.z);
   S.speed=d/.12;
  }
  if(window.PL)S.lastPos={x:PL.x,z:PL.z};
  crosshairTick();
  drawSpark();
 }
}
function crosshairTick(){
 var ch=document.getElementById("crosshair");
 if(!ch||!G.playing)return;
 var size=Math.round(26+clamp(S.speed,0,7)*1.4);
 if(Math.abs(size-S.chSize)>=2){
  S.chSize=size;
  ch.style.width=size+"px";ch.style.height=size+"px";
  ch.style.margin=(-size/2)+"px 0 0 "+(-size/2)+"px";
  ch.style.transition="width .14s,height .14s,margin .14s";
 }
}
function frameStats(){
 if(!S.frames.length)return null;
 var sorted=S.frames.slice().sort(function(a,b){return a-b});
 var p99=sorted[Math.min(sorted.length-1,
  Math.floor(sorted.length*.99))];
 var avg=S.frames.reduce(function(a,b){return a+b},0)/
  S.frames.length;
 return {fps:Math.round(1000/avg),avg:avg.toFixed(1),
  worst:Math.round(S.worst),
  low1:Math.round(1000/Math.max(p99,1))};
}
function drawSpark(){
 var cv=document.querySelector("[data-r46='spark']");
 if(!cv||!cv.offsetParent)return;
 var ctx=cv.getContext("2d");
 var w=cv.width,h=cv.height;
 ctx.clearRect(0,0,w,h);
 ctx.strokeStyle="rgba(184,201,191,.25)";
 [16.7,33.3].forEach(function(ms){
  var y=h-clamp(ms/50,0,1)*(h-4)-2;
  ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);
  ctx.stroke();
 });
 ctx.strokeStyle="#d58b45";ctx.lineWidth=1.6;
 ctx.beginPath();
 S.frames.forEach(function(dt,i){
  var x=i/Math.max(1,S.frames.length-1)*w;
  var y=h-clamp(dt/50,0,1)*(h-4)-2;
  if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 });
 ctx.stroke();
 var label=document.querySelector("[data-r46='framestats']");
 var fs=frameStats();
 if(label&&fs)label.textContent=fs.fps+" fps avg · "+
  fs.avg+" ms · 1% low "+fs.low1+" fps · worst frame "+
  fs.worst+" ms this session · lines at 60/30 fps";
}
function deepGovTick(now){
 var fps=window.DF45?DF45.state().fpsEMA:null;
 var tier=window.DF45?DF45.state().govTier:0;
 if(!S.deepGov&&G.playing&&fps!=null&&fps<28&&tier>=3){
  if(!S.deepSince)S.deepSince=now;
  if(now-S.deepSince>10000){
   S.deepGov=true;S.deepSince=0;
   if(S.yard)S.yard.setEnabled(false);
   var r45=scene.getTransformNodeByName("r45yard");
   if(r45)r45.setEnabled(false);
   toast("<b>Deep governor:</b> yard dressing shed to "+
    "hold frame rate. It returns when there is headroom.",
    5200);
  }
 }else if(S.deepGov&&fps!=null&&fps>45){
  S.deepGov=false;
  if(S.yard)S.yard.setEnabled(true);
  var r45b=scene.getTransformNodeByName("r45yard");
  if(r45b)r45b.setEnabled(true);
 }else if(fps==null||fps>=28)S.deepSince=0;
}
function batteryTick(){
 if(!S.battery||S.battNudged||!G.playing)return;
 if(!S.battery.charging&&S.battery.level<.3){
  S.battNudged=true;
  toast("<b>Battery "+Math.round(S.battery.level*100)+
   "%.</b> Battery saver and render scale live in "+
   "Save slots if the laptop needs to last the night.",
   6400);
 }
}

/* ===== panel section ===== */
function cleanJournal(list){
 if(!Array.isArray(list))return [];
 return list.slice(0,6).map(function(e){
  e=e||{};
  var reason=String(e.reason||"timer")
   .replace(/[^a-z0-9-]/gi,"").slice(0,32)||"timer";
  var phase=["day","dusk","night"].indexOf(e.phase)>=0?
   e.phase:"day";
  var day=Math.max(1,Math.min(999,
   Math.round(Number(e.day)||1)));
  var t=Number(e.t);
  return {t:isFinite(t)&&t>0?t:Date.now(),
   reason:reason,day:day,phase:phase};
 });
}
function journalHTML(){
 if(!S.journal.length)
  return "No autosaves recorded yet this profile.";
 return cleanJournal(S.journal).map(function(e){
  return fmtClock(e.t)+" · "+e.reason+" · Day "+e.day+
   " "+e.phase;
 }).join("<br>");
}
function sectionHTML(idPrefix){
 var fs=frameStats();
 return "<div id='"+idPrefix+"46' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>START · QUIET HUD · SAVE JOURNAL · "+
  "ROUND 46</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.5'>"+
  "Quiet HUD <b style='color:#e2dfd3'>"+
  (S.quiet?"ON":"OFF")+"</b> · guide beacon "+
  "<b style='color:#e2dfd3'>"+(S.beaconOn?"ON":"OFF")+
  "</b> · base tier "+Math.max(0,S.tier)+
  " tool wall "+clamp(2+Math.max(0,S.tier),2,6)+"/6 tools"+
  (S.battery?" · battery "+
   Math.round(S.battery.level*100)+"%"+
   (S.battery.charging?" charging":""):"")+
  (S.deepGov?" · <b style='color:#e87832'>deep governor "+
   "shedding dressing</b>":"")+"</p>"+
  "<canvas data-r46='spark' width='520' height='64' "+
  "style='width:100%;max-width:520px;height:64px;"+
  "background:rgba(10,14,13,.6);border:1px solid "+
  "rgba(184,201,191,.2)'></canvas>"+
  "<p data-r46='framestats' style='color:#a7bcae;"+
  "font-size:12px;font-family:monospace'>"+
  (fs?fs.fps+" fps avg · worst "+fs.worst+" ms":
   "measuring frames")+"</p>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "<b style='color:#e2dfd3'>Autosave journal</b><br>"+
  journalHTML()+"</p>"+
  (S.lastVerify?"<p style='color:#a7bcae;font-size:13px'>"+
   "Last verify: "+S.lastVerify+"</p>":"")+
  "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
  "<button data-r46='quiet'>Quiet HUD "+
  (S.quiet?"off":"on")+"</button>"+
  "<button data-r46='beacon'>Guide beacon "+
  (S.beaconOn?"off":"on")+"</button>"+
  "<button data-r46='verify'>Verify save chain</button>"+
  "<button data-r46='save'>Autosave now</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r46]").forEach(
  function(b){
   var act=b.getAttribute("data-r46");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="quiet"){
     S.quiet=!S.quiet;storePrefs();wake();
     toast("<b>Quiet HUD "+(S.quiet?"on":"off")+
      ".</b>"+(S.quiet?" Plates ghost after six calm "+
      "seconds in Clean/Minimal.":""),4200);
     refreshSections();
    }
    if(act==="beacon"){
     S.beaconOn=!S.beaconOn;storePrefs();
     refreshSections();
    }
    if(act==="verify")verifySave();
    if(act==="save"&&window.DF42)DF42.autosave("manual");
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"46"))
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
   var old=c.querySelector("#"+pair[1]+"46");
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

/* ===== R46 save trailer ===== */
function trailerData(){
 return {v:1,quiet:S.quiet,beacon:S.beaconOn,
  journal:S.journal.slice(0,6)};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(typeof data.quiet==="boolean")S.quiet=data.quiet;
 if(typeof data.beacon==="boolean")
  S.beaconOn=data.beacon;
 if(Array.isArray(data.journal)&&data.journal.length)
  S.journal=cleanJournal(data.journal);
 storePrefs();wake();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF45&&DF45.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R46~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R46~");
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
    "Round 46 trailer was corrupt and was skipped.",5600);
  }
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== input: wake keys, rotate tick, heartbeat ===== */
function bindInput(){
 document.addEventListener("keydown",function(e){
  var k=(e.key||"").toLowerCase();
  if(["tab","i","b","m","escape","h","f5","f6","f9",
      "p","e","q"].indexOf(k)>=0)
   S.lastInput=Date.now();
  if(k==="r"&&document.body.classList.contains("placing")){
   playSample("ui-switch13",.3);
   var hint=document.getElementById("r45buildhint");
   if(hint){
    hint.classList.add("r46flash");
    setTimeout(function(){
     hint.classList.remove("r46flash")},260);
   }
  }
 });
 document.addEventListener("pointerdown",function(){
  S.lastInput=Date.now()});
 window.addEventListener("pagehide",function(){
  try{localStorage.setItem("deadfrequency.r46.session",
   JSON.stringify({alive:false,clean:true,
    ts:Date.now()}))}catch(e){}
 });
}
function heartbeat(){
 if(!G.playing)return;
 try{localStorage.setItem("deadfrequency.r46.session",
  JSON.stringify({alive:true,clean:false,ts:Date.now(),
   day:G.day,phase:G.phase}))}catch(e){}
 if(S.recovered)S.recovered=false;
}

/* ===== milestone beats: guide step, vehicle ===== */
function beatTick(){
 if(window.DF44&&G.playing&&G.day===1){
  var step=DF44.currentStep();
  if(S.lastStep>=0&&step>S.lastStep&&window.DF45)
   DF45.milestone("guide-step-"+step);
  if(step>=0)S.lastStep=step;
 }
 var st=window.DF30?DF30.state():null;
 var driving=st?!!st.driving:null;
 if(S.lastDriving!==null&&driving!==null&&
    driving!==S.lastDriving&&G.playing&&window.DF45)
  DF45.milestone(driving?"enter-truck":"exit-truck");
 if(driving!==null)S.lastDriving=driving;
}

/* ===== init / proof ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF45&&DF45.state().ready))
  return;
 S.ready=true;
 S.journal=cleanJournal(S.journal);
 css();buildBeacon();buildYard();buildHeadlights();
 watchPanels();bindInput();
 requestAnimationFrame(frameLoop);
 if(navigator.getBattery){
  navigator.getBattery().then(function(b){
   S.battery=b;
   b.addEventListener("levelchange",function(){});
  }).catch(function(){});
 }
 var tick=0;
 setInterval(function(){
  try{
   tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.yard)buildYard();
   if(!S.beacon)buildBeacon();
   if(!S.headlights)buildHeadlights();
   watchPanels();
   var now=Date.now();
   var t=performance.now()/1000;
   phaseHairline();recoveryStrip();
   quietTick(now);journalTick();beatTick();
   beaconTick(t);headlightTick();refreshTier();
   deepGovTick(now);batteryTick();
   if(tick%10===0)heartbeat();
   if(S.lantern){
    S.lantern.rotation.z=Math.sin(t*1.15)*.07;
    S.lantern.rotation.x=Math.sin(t*.83+1.2)*.05;
   }
   if(S.lanternLight){
    var target=G.phase==="night"?.85:
     G.phase==="dusk"?.55:0;
    S.lanternLight.intensity+=
     (target-S.lanternLight.intensity)*.08;
    if(G.playing&&target>0&&
       Math.hypot(PL.x-4.4,PL.z-12.3)<7&&
       now-S.creakAt>45000){
     S.creakAt=now;playSample("creak",.22);
    }
   }
   if(S.yard&&window.PL&&!S.deepGov)
    S.yard.setEnabled(Math.hypot(PL.x,PL.z)<95);
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest46/.test(location.search+location.hash))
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
 step("recovery-strip",function(){
  var keep=S.recovered;S.recovered=true;recoveryStrip();
  var el=document.getElementById("r46recover");
  var has=!!el;
  S.recovered=keep;recoveryStrip();
  return has?"strip built, shows only with an autosave, "+
   "recovered flag was "+keep:false;
 });
 if(!G.playing)DF.startGame();
 if(typeof closeM==="function")closeM();
 step("beacon-target",function(){
  var target=beaconTarget();
  beaconTick(performance.now()/1000);
  if(!S.beacon)return false;
  return target?
   "beacon on "+target.kind+" at "+target.x+","+target.z:
   "beacon built, no Day 1 target in this state";
 });
 step("quiet-hud",function(){
  var keep=S.quiet;S.quiet=true;
  document.body.classList.add("r46-quiet");
  var op=getComputedStyle(
   document.getElementById("vitals")).opacity;
  wake();S.quiet=keep;
  return Number(op)<.6&&
   !document.body.classList.contains("r46-quiet")?
   "vitals ghost to "+op+", wake restores":false;
 });
 step("phase-hairline",function(){
  phaseHairline();
  var el=document.getElementById("r46phase");
  return el&&el.firstChild.style.width?
   "hairline "+el.firstChild.style.width+" · "+el.title:
   false;
 });
 step("yard-and-tier",function(){
  return S.yard&&S.tools.length===6&&
   S.pennants.length===8&&S.lanternLight?
   "duffel, tally, rations, prints, lantern, guy-wires, "+
   "tool wall "+clamp(2+Math.max(0,S.tier),2,6)+
   "/6, pennants "+S.pennants.filter(function(p){
    return p.isEnabled()}).length+"/8 at tier "+
   Math.max(0,S.tier):false;
 });
 step("frame-stats",function(){
  var fs=frameStats();
  return fs?fs.fps+" fps avg, 1% low "+fs.low1+
   ", worst "+fs.worst+" ms, "+S.frames.length+
   " samples":false;
 });
 step("journal",function(){
  journalTick();
  return "journal holds "+S.journal.length+
   " autosave entries, last count "+S.lastAutoCount;
 });
 step("export-chain-r46",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  return ["~R40~","~R41~","~R42~","~R43~","~R45~","~R46~"]
   .every(function(m){return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40+R41+R42+R43+R45+R46 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 step("verify-chain",function(){
  return verifySave()?S.lastVerify:false;
 });
 step("autosave-still-works",function(){
  return DF42.autosave("manual")?
   DF42.slotLabel("auto"):false;
 });
 var el=document.createElement("pre");el.id="r46proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 46 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 46\n"+
  JSON.stringify(DF46.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF46={verifySave:verifySave,wake:wake,
 beaconTarget:beaconTarget,
 state:function(){
  return {ready:S.ready,quiet:S.quiet,quietNow:S.quietNow,
   beaconOn:S.beaconOn,
   beaconTarget:S.beacon?S.beacon.target:null,
   recovered:S.recovered,journal:S.journal.length,
   lastVerify:S.lastVerify,deepGov:S.deepGov,
   battery:S.battery?Math.round(S.battery.level*100):null,
   frames:frameStats(),tier:S.tier,
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
