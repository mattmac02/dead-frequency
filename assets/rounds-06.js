/* Dead Frequency round layers chunk 6/15 (extracted R109, deferred; order preserved). */
/* Round 61: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the return plate. Loading a run past Day 1
     shows one slim non-blocking plate (day, phase, chapter,
     core, undo hint) that retires on its own after seven
     seconds or four paces walked. Fresh Day 1 never sees
     it, so the opening stays clean.
   - Upgrades visible: a pigeon loft on the west yard grows
     roof, second tier, flight cage and lantern by chapter,
     its perched birds tracking your food stock; a memorial
     wall on the south yard lights two more candles per
     chapter and earns a brass name plate at kill milestones,
     with arch, bench, iron sides and lanterns by chapter.
   - World: a radio telescope dish on the north horizon,
     lathe-turned parabola on a truss mount, slewing slowly
     with a red blink after dusk. The frequency has a home.
   - Save: pre-import snapshot. Before any import replaces a
     live run, the current run is snapshotted; one click in
     Settings undoes the import. A failed import restores
     the previous snapshot untouched.
   - Laptop: heap soak watch. JS heap is sampled through the
     session and reported as growth per hour, with one quiet
     suggestion if a long session is swelling. Never silent,
     never auto-changed.
   - Atmosphere: recorded paper, clinks and timber only.
     No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 returnPlate:true,yard:true,dish:true,soak:true,
 plateOn:false,plateAt:0,plateStartPos:null,
 platesShown:0,plateText:"",
 loft:null,loftParts:0,loftStages:{},
 loftChapter:-1,birds:[],birdsOn:-1,
 wall:null,wallParts:0,wallStages:{},
 wallChapter:-1,candles:[],flames:[],flameMat:null,
 candlesOn:-1,plates:[],platesOn:-1,
 dishGroup:null,dishParts:0,dishAz:null,
 dishBlinkMat:null,
 importsGuarded:0,undos:0,suppressSnapshot:false,
 origImport:null,lastYardSoundAt:0,
 heapSamples:[],soakWarned:false,sessionAt:Date.now(),
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r61")||"null");
 if(p){
  ["returnPlate","yard","dish","soak"].forEach(
   function(k){if(p[k]===false)S[k]=false});
  ["importsGuarded","undos","platesShown"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r61",
  JSON.stringify({returnPlate:S.returnPlate,
   yard:S.yard,dish:S.dish,soak:S.soak,
   importsGuarded:S.importsGuarded,undos:S.undos,
   platesShown:S.platesShown}))}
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
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function resNow(k){
 var r=window.G&&G.res?G.res:window.RS;
 return r?Math.max(0,Number(r[k])||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}

/* ===== return plate: one slim plate after a load ===== */
function returnPlateState(force){
 var day=force&&force.day!=null?force.day:
  (window.G?G.day:1);
 var chapter=force&&force.chapter!=null?force.chapter:
  chapterNow();
 var playing=force&&force.playing!=null?force.playing:
  !!(window.G&&G.playing);
 var enabled=force&&"enabled" in force?force.enabled:
  S.returnPlate;
 return {show:!!(enabled&&playing&&
   (day>1||chapter>1)),
  day:day,chapter:chapter};
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r61plate{position:fixed;left:50%;top:86px;"+
 "transform:translateX(-50%) translateY(-8px);"+
 "z-index:7;opacity:0;pointer-events:none;"+
 "transition:opacity .45s ease,transform .45s ease;"+
 "background:rgba(16,20,17,.86);"+
 "border:1px solid rgba(184,201,191,.28);"+
 "color:#a7bcae;padding:8px 16px;"+
 "font:600 12px 'IBM Plex Sans',sans-serif;"+
 "letter-spacing:.1em;display:flex;gap:14px;"+
 "align-items:center;white-space:nowrap}"+
 "#r61plate.on{opacity:1;transform:translateX(-50%)}"+
 "#r61plate .head{color:#d58b45;font-weight:700;"+
 "letter-spacing:.16em}"+
 "#r61plate b{color:#e2dfd3;font-weight:700}"+
 "@media (max-width:760px){#r61plate{top:118px;"+
 "font-size:11px;gap:8px;padding:7px 10px;"+
 "white-space:normal;text-align:center;max-width:92vw}}"+
 "@media (prefers-reduced-motion:reduce)"+
 "{#r61plate{transition:none}}";
 document.head.appendChild(st);
}
function plateEl(){
 var el=document.getElementById("r61plate");
 if(!el){
  el=document.createElement("div");el.id="r61plate";
  el.setAttribute("role","status");
  document.body.appendChild(el);
 }
 return el;
}
function showReturnPlate(){
 var st=returnPlateState();
 if(!st.show)return false;
 var phase=window.G?G.phase:"day";
 var core=window.G?Math.ceil(G.coreHP)+"/"+
  G.coreMax:"?";
 var html="<span class='head'>WELCOME BACK</span>"+
  "<span>Day <b>"+st.day+"</b> · "+esc(phase)+
  "</span><span>Chapter <b>"+st.chapter+
  "</b></span><span>Core <b>"+core+"</b></span>"+
  "<span>autosave on · undo import in Settings</span>";
 var el=plateEl();
 el.innerHTML=html;
 S.plateText=html;
 el.classList.add("on");
 S.plateOn=true;S.plateAt=Date.now();
 S.plateStartPos=window.PL?{x:PL.x,z:PL.z}:null;
 S.platesShown++;storePrefs();
 playSample("paper2",.22);
 return true;
}
function hideReturnPlate(){
 if(!S.plateOn)return;
 plateEl().classList.remove("on");
 S.plateOn=false;
}
function plateTick(){
 if(!S.plateOn)return;
 var aged=Date.now()-S.plateAt>7000;
 var walked=false;
 if(S.plateStartPos&&window.PL)
  walked=Math.hypot(PL.x-S.plateStartPos.x,
   PL.z-S.plateStartPos.z)>=4;
 if(aged||walked||!(window.G&&G.playing))
  hideReturnPlate();
}

/* ===== mesh helpers ===== */
function mat(name,hex,emissive){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r61bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r61cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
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
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== pigeon loft: grows by chapter, birds by food ===== */
function birdsFor(food){
 return clamp(Math.floor(food/2),0,8);
}
function buildBird(parent,x,y,z,ry,mBody,mHead){
 var b=new BABYLON.TransformNode("r61bird",scene);
 b.parent=parent;b.position.set(x,y,z);
 b.rotation.y=ry;
 var body=cy(b,0,.16,0,.3,.55,mBody,10,.16);
 body.rotation.x=Math.PI/2-.5;
 cy(b,0,.38,.26,.17,.2,mHead,8);
 var tail=bx(b,0,.1,-.34,.26,.05,.34,mBody);
 tail.rotation.x=.55;
 bx(b,-.17,.2,-.02,.05,.3,.42,mHead,0,.35);
 bx(b,.17,.2,-.02,.05,.3,.42,mHead,0,-.35);
 bx(b,0,.02,.08,.16,.05,.2,mHead);
 return b;
}
function buildLoft(){
 if(S.loft||!window.scene)return;
 var g=new BABYLON.TransformNode("r61loft",scene);
 var wood=mat("r61p_wood","#7a5c3a"),
  darkWood=mat("r61p_dark","#54402a"),
  cream=mat("r61p_cream","#ddd6c2"),
  steel=mat("r61p_steel","#454e4a"),
  olive=mat("r61p_olive","#5c6348"),
  red=mat("r61p_red","#94452e"),
  birdA=mat("r61p_birdA","#8b9296"),
  birdB=mat("r61p_birdB","#5d6b74");
 bx(g,0,.07,0,4.6,.14,3.8,mat("r61p_gravel","#6e6a5e"));
 /* chapter 1: legs, first tier of boxes, perch rail */
 [[-1.5,-1.1],[1.5,-1.1],[-1.5,1.1],[1.5,1.1]]
  .forEach(function(p){
   bx(g,p[0],.8,p[1],.18,1.6,.18,darkWood)});
 bx(g,0,1.68,0,3.6,.16,2.7,wood);
 bx(g,0,2.5,-1.18,3.6,1.6,.16,cream);
 bx(g,-1.72,2.5,0,.16,1.6,2.5,cream);
 bx(g,1.72,2.5,0,.16,1.6,2.5,cream);
 for(var i=0;i<4;i++){
  var x=-1.32+i*.88;
  bx(g,x,2.5,.55,.1,1.6,1.3,wood);
  bx(g,x+.44,2.15,1.22,.5,.62,.1,darkWood);
  bx(g,x+.44,2.15,1.3,.34,.44,.06,olive);
 }
 bx(g,0,3.38,0,3.7,.14,2.8,wood);
 segment(g,[-1.9,2.05,1.75],[1.9,2.05,1.75],.07,
  steel);
 bx(g,-1.9,1.05,1.75,.12,2.1,.12,steel);
 bx(g,1.9,1.05,1.75,.12,2.1,.12,steel);
 cy(g,2.35,.45,1.2,.7,.9,olive,12); /* feed drum */
 bx(g,-2.35,.35,1.1,.95,.55,.8,wood); /* seed crate */
 /* perched birds appear with food stock */
 S.birds=[];
 var perch=[[-1.55,2.08,1.75,.3],[-.75,2.08,1.75,-.2],
  [.1,2.08,1.75,.5],[.95,2.08,1.75,-.4],
  [1.6,2.08,1.75,.15],[-1.1,3.48,.9,2.8],
  [.35,3.48,1.05,3.3],[1.35,3.48,.75,2.6]];
 perch.forEach(function(p,i){
  S.birds.push(buildBird(g,p[0],p[1],p[2],p[3],
   i%2?birdB:birdA,i%2?birdA:birdB));
 });
 /* chapter 2: pitched roof and landing board */
 var st2=stageNode(g,"r61loft_ch2");
 var r1=bx(st2,-.95,4.05,0,2.3,.14,3.2,red);
 r1.rotation.z=.42;
 var r2=bx(st2,.95,4.05,0,2.3,.14,3.2,red);
 r2.rotation.z=-.42;
 bx(st2,0,4.5,0,.4,.18,3.2,darkWood);
 var land=bx(st2,0,1.85,1.65,3.4,.1,.8,wood);
 land.rotation.x=.18;
 S.loftStages[2]=st2;
 /* chapter 3: second tier of boxes on the side */
 var st3=stageNode(g,"r61loft_ch3");
 bx(st3,2.45,1.1,0,.16,2.2,.16,darkWood);
 bx(st3,2.45,1.1,1.6,.16,2.2,.16,darkWood);
 bx(st3,2.45,2.85,.8,1.5,1.5,1.9,cream);
 bx(st3,2.45,3.68,.8,1.7,.14,2.1,wood);
 [.25,.8,1.35].forEach(function(z){
  bx(st3,3.24,2.85,z,.08,.55,.45,darkWood)});
 segment(st3,[3.35,2.35,-.2],[3.35,2.35,1.8],.06,
  steel);
 S.loftStages[3]=st3;
 /* chapter 4: flight cage frame */
 var st4=stageNode(g,"r61loft_ch4");
 [[-2.6,2.6],[2.6,2.6],[-2.6,4.6],[2.6,4.6]]
  .forEach(function(p){
   bx(st4,p[0],1.7,p[1],.1,3.4,.1,steel)});
 bx(st4,0,3.42,2.6,5.3,.08,.08,steel);
 bx(st4,0,3.42,4.6,5.3,.08,.08,steel);
 bx(st4,-2.6,3.42,3.6,.08,.08,2.1,steel);
 bx(st4,2.6,3.42,3.6,.08,.08,2.1,steel);
 for(var f=0;f<7;f++)
  bx(st4,-2.4+f*.8,1.7,4.6,.035,3.3,.035,steel);
 for(var s2=0;s2<3;s2++){
  bx(st4,-2.6,1.7,3.1+s2*.55,.035,3.3,.035,steel);
  bx(st4,2.6,1.7,3.1+s2*.55,.035,3.3,.035,steel);
 }
 segment(st4,[-1.6,2.2,4.4],[1.6,2.2,4.4],.06,wood);
 S.loftStages[4]=st4;
 /* chapter 5: banner and lantern */
 var st5=stageNode(g,"r61loft_ch5");
 bx(st5,-2.2,2.4,-1.6,.13,4.8,.13,darkWood);
 bx(st5,2.2,2.4,-1.6,.13,4.8,.13,darkWood);
 bx(st5,0,4.35,-1.6,4.4,.8,.07,cream);
 bx(st5,0,4.35,-1.55,4.4,.24,.04,olive);
 S.loftLampMat=mat("r61p_lamp","#f2d49a","#000000");
 bx(st5,2.2,3.6,-1.15,.3,.44,.3,steel);
 bx(st5,2.2,3.6,-1.12,.2,.3,.2,S.loftLampMat);
 S.loftStages[5]=st5;
 g.position.set(-16.5,0,-7.5);
 g.rotation.y=.55;
 finish(g);
 S.loft=g;
 refreshLoft();
}
function refreshLoft(forceFood,forceChapter){
 if(!S.loft)return {parts:0,birds:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.loftStages[n])
   S.loftStages[n].setEnabled(chapter>=n);
 });
 var birds=birdsFor(food);
 S.birds.forEach(function(b,i){
  b.setEnabled(i<birds)});
 S.loftChapter=chapter;S.birdsOn=birds;
 S.loftParts=countVisible(S.loft);
 return {parts:S.loftParts,birds:birds,
  chapter:chapter};
}

/* ===== memorial wall: candles by chapter, plates by kills */
var PLATE_AT=[1,10,25,50,100,150,225,325,450,600];
function candlesFor(chapter){
 return clamp(chapter,1,7)*2;
}
function platesFor(kills){
 return PLATE_AT.filter(function(n){
  return kills>=n}).length;
}
function buildWall(){
 if(S.wall||!window.scene)return;
 var g=new BABYLON.TransformNode("r61wall",scene);
 var stone=mat("r61w_stone","#6b6e66"),
  darkStone=mat("r61w_dark","#4c4f49"),
  wood=mat("r61w_wood","#7a5c3a"),
  brass=mat("r61w_brass","#b08d4f"),
  steel=mat("r61w_steel","#454e4a"),
  wax=mat("r61w_wax","#e8dcc0"),
  olive=mat("r61w_olive","#5c6348"),
  red=mat("r61w_red","#94452e");
 bx(g,0,.07,0,6.2,.14,3.4,mat("r61w_gravel","#6e6a5e"));
 /* chapter 1: low stone wall, ledge, candle rows */
 bx(g,0,1.05,-.7,5.6,2.1,.5,stone);
 bx(g,0,2.18,-.7,5.9,.18,.8,darkStone);
 bx(g,0,.32,-.28,5.6,.5,.45,darkStone);
 for(var r=0;r<5;r++)
  bx(g,-2.24+r*1.12,1.05,-.42,.08,1.9,.06,darkStone);
 S.candles=[];S.flames=[];
 S.flameMat=mat("r61w_flame","#f2c979","#000000");
 for(var i=0;i<14;i++){
  var row=i<7?0:1;
  var x=-2.1+(i%7)*.7;
  var y=row? .72:1.42;
  var z=row? -.12:-.38;
  var holder=cy(g,x,y-.22,z,.24,.1,brass,10);
  var candle=cy(g,x,y,z,.15,.42-(i%3)*.07,wax,8);
  var flame=cy(g,x,y+.3,z,.09,.22,S.flameMat,7,.015);
  S.candles.push(candle);S.flames.push(flame);
  holder.isPickable=false;
 }
 /* brass name plates earn in at kill milestones */
 S.plates=[];
 for(var pI=0;pI<10;pI++){
  var px=-2.25+(pI%5)*1.12;
  var py=pI<5?1.78:.95;
  var plate=bx(g,px,py,-.43,.92,.3,.05,brass);
  bx(plate,0,0,.04,.7,.07,.02,darkStone);
  S.plates.push(plate);
 }
 cy(g,-2.9,.4,.6,.62,.8,olive,10); /* offering pot */
 bx(g,2.9,.3,.6,.8,.5,.6,wood); /* crate of candles */
 /* chapter 2: arch over the wall */
 var st2=stageNode(g,"r61wall_ch2");
 bx(st2,-2.95,1.9,-.7,.55,3.8,.7,stone);
 bx(st2,2.95,1.9,-.7,.55,3.8,.7,stone);
 bx(st2,0,3.95,-.7,6.5,.5,.8,darkStone);
 bx(st2,0,3.62,-.7,1.6,.28,.86,brass);
 S.wallStages[2]=st2;
 /* chapter 3: bench and flower boxes */
 var st3=stageNode(g,"r61wall_ch3");
 bx(st3,0,.55,1.35,3.2,.12,.55,wood);
 bx(st3,-1.35,.27,1.35,.16,.55,.5,darkStone);
 bx(st3,1.35,.27,1.35,.16,.55,.5,darkStone);
 bx(st3,0,.92,1.62,3.2,.5,.1,wood);
 [-2.2,2.2].forEach(function(x){
  bx(st3,x,.35,.75,1.1,.5,.55,darkStone);
  for(var fl=0;fl<4;fl++)
   cy(st3,x-.36+fl*.24,.78,.75,.17,.34,
    fl%2?red:olive,7,.05);
 });
 S.wallStages[3]=st3;
 /* chapter 4: iron side rails */
 var st4=stageNode(g,"r61wall_ch4");
 [-3.3,3.3].forEach(function(x){
  for(var bI=0;bI<5;bI++)
   bx(st4,x,.75,-.9+bI*.62,.06,1.5,.06,steel);
  segment(st4,[x,1.52,-.95],[x,1.52,1.65],.07,steel);
  bx(st4,x,.85,1.75,.22,1.7,.22,stone);
  cy(st4,x,1.82,1.75,.34,.26,darkStone,8,.1);
 });
 S.wallStages[4]=st4;
 /* chapter 5: lantern posts */
 var st5=stageNode(g,"r61wall_ch5");
 S.wallLampMat=mat("r61w_lamp","#f2d49a","#000000");
 [-2.6,2.6].forEach(function(x){
  bx(st5,x,1.5,1.9,.15,3.0,.15,steel);
  bx(st5,x,3.15,1.9,.42,.55,.42,steel);
  bx(st5,x,3.15,1.9,.28,.38,.28,S.wallLampMat);
  cy(st5,x,3.58,1.9,.6,.3,darkStone,8,.12);
 });
 S.wallStages[5]=st5;
 g.position.set(-4,0,-16.5);
 g.rotation.y=.12;
 finish(g);
 S.wall=g;
 refreshWall();
}
function refreshWall(forceKills,forceChapter){
 if(!S.wall)return {parts:0,candles:0,plates:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var kills=forceKills!=null?forceKills:
  (window.G?Number(G.kills)||0:0);
 [2,3,4,5].forEach(function(n){
  if(S.wallStages[n])
   S.wallStages[n].setEnabled(chapter>=n);
 });
 var candles=candlesFor(chapter);
 S.flames.forEach(function(f,i){
  f.setEnabled(i<candles)});
 var plates=platesFor(kills);
 S.plates.forEach(function(p,i){
  p.setEnabled(i<plates)});
 S.wallChapter=chapter;
 S.candlesOn=candles;S.platesOn=plates;
 S.wallParts=countVisible(S.wall);
 return {parts:S.wallParts,candles:candles,
  plates:plates,chapter:chapter};
}
function wallTick(now){
 var on=isDark()&&!extrasOff();
 if(S.flameMat){
  var flick=on?(reducedMotion()?1:
   .82+Math.sin(now/130)*.1+
   Math.sin(now/47)*.08):0;
  S.flameMat.emissiveColor=new BABYLON.Color3(
   1.05*flick,.62*flick,.2*flick);
 }
 [S.loftLampMat,S.wallLampMat].forEach(function(m){
  if(m)m.emissiveColor=on?
   new BABYLON.Color3(.95,.68,.32):
   new BABYLON.Color3(0,0,0);
 });
}

/* ===== radio dish: north horizon landmark ===== */
function buildDish(){
 if(S.dishGroup||!window.scene)return;
 var g=new BABYLON.TransformNode("r61dish",scene);
 var concrete=mat("r61d_conc","#8a8d84"),
  steel=mat("r61d_steel","#454e4a"),
  pale=mat("r61d_pale","#cfd2c6"),
  dark=mat("r61d_dark","#23282a"),
  rust=mat("r61d_rust","#7a4a34"),
  rock=mat("r61d_rock","#5d6058"),
  wood=mat("r61d_wood","#7a5c3a"),
  glass=mat("r61d_glass","#9db8bd");
 pale.backFaceCulling=false;
 /* rocky rise and concrete apron */
 [[0,0,34,3.4],[12,6,18,2.2],[-13,5,20,2.5],
  [6,-10,16,1.9],[-8,-11,17,2.1]].forEach(
  function(r,i){
   var m=bx(g,r[0],r[3]/2-.5,r[1],r[2],r[3],
    r[2]*.8,rock,i*.45);
   m.rotation.z=(i%3-1)*.05;
  });
 cy(g,0,1.5,0,15,.7,concrete,24);
 /* pedestal and truss mount */
 cy(g,0,5.2,0,5.4,6.8,concrete,16,4.4);
 bx(g,0,8.9,0,6.4,.8,6.4,steel);
 [[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]]
  .forEach(function(p){
   segment(g,[p[0],9.2,p[1]],[p[0]*.45,14.6,0],
    .34,steel);
  });
 segment(g,[-2.6,11.4,-2.6],[2.6,11.4,2.6],.18,steel);
 segment(g,[2.6,11.4,-2.6],[-2.6,11.4,2.6],.18,steel);
 bx(g,-3.4,14.6,0,.7,2.6,2.2,rust);
 bx(g,3.4,14.6,0,.7,2.6,2.2,rust);
 /* azimuth group: dish, feed tripod, counterweight */
 var az=new BABYLON.TransformNode("r61dishAz",scene);
 az.parent=g;az.position.set(0,14.6,0);
 var tilt=new BABYLON.TransformNode("r61dishTilt",
  scene);
 tilt.parent=az;tilt.rotation.x=-.82;
 var shape=[];
 for(var i=0;i<=10;i++){
  var r=i/10*11;
  shape.push(new BABYLON.Vector3(r,
   (r/11)*(r/11)*2.7,0));
 }
 var dish=BABYLON.MeshBuilder.CreateLathe("r61parabola",
  {shape:shape,tessellation:36,
   sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);
 dish.material=pale;dish.parent=tilt;
 dish.isPickable=false;
 var rim=BABYLON.MeshBuilder.CreateTorus("r61rim",
  {diameter:22,thickness:.28,tessellation:40},scene);
 rim.position.y=2.7;rim.rotation.x=Math.PI/2;
 rim.material=steel;rim.parent=tilt;
 rim.isPickable=false;
 for(var rib=0;rib<8;rib++){
  var ang=rib/8*Math.PI*2;
  segment(tilt,[0,-.4,0],
   [Math.cos(ang)*10.6,2.55,Math.sin(ang)*10.6],
   .22,steel);
 }
 cy(tilt,0,-1.1,0,2.6,2.2,dark,14);
 /* feed horn on tripod legs */
 for(var leg=0;leg<3;leg++){
  var la=leg/3*Math.PI*2+.5;
  segment(tilt,[Math.cos(la)*10.2,2.6,
   Math.sin(la)*10.2],[0,7.6,0],.16,steel);
 }
 cy(tilt,0,7.6,0,1.15,1.9,rust,12,.45);
 S.dishBlinkMat=mat("r61d_blink","#c9553e","#000000");
 cy(tilt,0,8.75,0,.4,.4,S.dishBlinkMat,8);
 bx(az,0,-3.4,-2.4,3.4,2.4,2.0,dark);
 S.dishAz=az;S.dishTilt=tilt;
 /* control cabin, mast, fence, crates */
 var cab=stageNode(g,"r61cabin");
 cab.position.set(11,0,7);cab.rotation.y=-.5;
 bx(cab,0,1.9,0,7.2,3.8,5.0,concrete);
 bx(cab,0,4.05,0,7.8,.35,5.6,dark);
 bx(cab,-1.8,1.5,2.56,1.1,3.0,.14,wood);
 bx(cab,1.6,2.4,2.56,2.2,1.2,.12,glass);
 bx(cab,2.6,4.9,-1.4,.7,1.6,.7,rust);
 cy(g,-10,4.5,8,.22,9,steel,8);
 segment(g,[-10,8.6,8],[-8.6,8.6,8],.08,steel);
 segment(g,[-10,7.8,8],[-8.9,7.8,8],.08,steel);
 for(var fp=0;fp<9;fp++)
  bx(g,-14+fp*3.5,.8,13.5,.16,1.6,.16,wood);
 segment(g,[-14,1.35,13.5],[14,1.35,13.5],.07,wood);
 [[-7,10.5],[8.5,-6],[13,-2]].forEach(
  function(p,i){
   bx(g,p[0],.7,p[1],1.4,1.4,1.4,i%2?wood:rust,i*.6);
   cy(g,p[0]+1.7,.65,p[1]+.6,.9,1.3,steel,12);
  });
 g.position.set(-38,0,-140);
 g.rotation.y=.35;
 finish(g);
 S.dishGroup=g;
 S.dishParts=g.getChildMeshes().length;
}
function dishTick(now){
 if(S.dishAz&&S.dish&&!reducedMotion()&&
    !extrasOff()){
  S.dishAz.rotation.y=Math.sin(now/42000)*.55;
  if(S.dishTilt)
   S.dishTilt.rotation.x=-.82+
    Math.sin(now/31000+1.2)*.13;
 }
 if(S.dishBlinkMat){
  var on=S.dish&&isDark()&&!extrasOff()&&
   (now%2600)<260;
  S.dishBlinkMat.emissiveColor=on?
   new BABYLON.Color3(1.1,.3,.18):
   new BABYLON.Color3(0,0,0);
 }
}

/* ===== pre-import snapshot and undo ===== */
var UNDO_KEY="deadfrequency.r61.undo";
function readUndo(){
 try{
  var rec=JSON.parse(localStorage.getItem(UNDO_KEY)||
   "null");
  if(rec&&typeof rec.code==="string"&&
     rec.code.length>40)return rec;
 }catch(e){}
 return null;
}
function undoText(){
 var rec=readUndo();
 if(!rec)return "no pre-import snapshot held";
 var mins=Math.max(0,Math.round(
  (Date.now()-(rec.at||0))/60000));
 return "snapshot of Day "+(rec.day||1)+" "+
  (rec.phase||"day")+" held ("+
  (mins<1?"just now":mins+"m old")+")";
}
function undoImport(){
 var rec=readUndo();
 if(!rec){
  toast("<b>Undo import:</b> no snapshot held.",4200);
  return false;
 }
 if(!S.origImport){
  toast("<b>Undo import:</b> save chain not ready.",
   4200);
  return false;
 }
 S.suppressSnapshot=true;
 var ok=false;
 try{ok=S.origImport(rec.code)!==false}
 catch(e){ok=false}
 S.suppressSnapshot=false;
 if(ok){
  try{localStorage.removeItem(UNDO_KEY)}catch(e){}
  S.undos++;storePrefs();
  playSample("paper1",.3);
  toast("<b>Import undone.</b> Back to Day "+
   (window.G?G.day:rec.day)+".",5200);
  refreshLoft();refreshWall();showReturnPlate();
 }else{
  toast("<b>Undo failed.</b> Snapshot kept.",5200);
 }
 refreshSections();
 return ok;
}

/* ===== laptop heap soak watch ===== */
function heapMB(){
 try{
  if(performance.memory&&
     performance.memory.usedJSHeapSize)
   return performance.memory.usedJSHeapSize/1048576;
 }catch(e){}
 return null;
}
function soakStats(samples){
 var arr=(samples||[]).filter(function(s){
  return s&&typeof s.mb==="number"});
 if(arr.length<2)return {n:arr.length,growth:0,
  perHour:0,minutes:0,
  verdict:"soak watch warming up"};
 var first=arr[0],last=arr[arr.length-1];
 var minutes=Math.max(.01,(last.at-first.at)/60000);
 var growth=last.mb-first.mb;
 var perHour=growth/(minutes/60);
 var verdict=perHour<40?"heap steady":
  perHour<120?"heap creeping slowly":
  perHour<300?"heap growing, watch it":
  "heap swelling, balanced preset advised";
 return {n:arr.length,
  growth:Math.round(growth*10)/10,
  perHour:Math.round(perHour),
  minutes:Math.round(minutes),
  now:Math.round(last.mb),verdict:verdict};
}
function soakTick(){
 if(!S.soak)return;
 var mb=heapMB();
 if(mb==null)return;
 var now=Date.now();
 var last=S.heapSamples[S.heapSamples.length-1];
 if(last&&now-last.at<25000)return;
 S.heapSamples.push({at:now,mb:mb});
 while(S.heapSamples.length>240)
  S.heapSamples.shift();
 var st=soakStats(S.heapSamples);
 if(!S.soakWarned&&st.minutes>=10&&
    st.perHour>=300&&window.G&&G.playing&&
    G.quality==="high"){
  S.soakWarned=true;
  toast("<b>Laptop soak:</b> heap growing about "+
   st.perHour+" MB an hour. The balanced preset "+
   "in Settings will ease it.",7000);
 }
}
function soakText(){
 var st=soakStats(S.heapSamples);
 if(heapMB()==null)
  return "heap not reported by this browser";
 return "heap "+(st.now||Math.round(heapMB()))+
  " MB · "+(st.growth>=0?"+":"")+st.growth+
  " MB over "+st.minutes+"m ("+st.perHour+
  " MB/h, "+st.verdict+")";
}
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;
   ta.style.cssText="position:fixed;opacity:0";
   document.body.appendChild(ta);
   ta.select();
   var ok=document.execCommand("copy");
   ta.remove();
   return !!ok;
  }catch(e){return false}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(text)
   .then(function(){return true})
   .catch(function(){return fallback()});
 }
 return Promise.resolve(fallback());
}
function copyReport(){
 return copyText("Dead Frequency laptop soak report\n"+
  soakText()+"\nUndo: "+undoText()+
  "\nQuality "+(window.G?G.quality:"?"))
  .then(function(ok){
   if(ok){
    toast("<b>Soak report copied.</b>",3800);
    playSample("ui-click1",.3);
   }
   return ok;
  });
}
function yardSoundTick(){
 if(!S.yard||!window.G||!G.playing||!window.PL)
  return;
 if(G.phase!=="day")return;
 if(Date.now()-S.lastYardSoundAt<90000)return;
 if(Math.random()>.02)return;
 var nearLoft=Math.hypot(PL.x+16.5,PL.z+7.5)<14;
 var nearWall=Math.hypot(PL.x+4,PL.z+16.5)<14;
 if(!nearLoft&&!nearWall)return;
 S.lastYardSoundAt=Date.now();
 playSample(nearLoft?"paper1":"clink2",.13);
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 return "<div id='"+idPrefix+"61' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>RETURN PLATE · PIGEON LOFT · "+
  "MEMORIAL · ROUND 61</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Return plate "+(S.returnPlate?"ON":"OFF")+
  " · shown "+S.platesShown+" times<br>"+
  "Pigeon loft chapter "+
  Math.max(1,S.loftChapter)+"/7 · "+
  Math.max(0,S.birdsOn)+"/8 birds perched<br>"+
  "Memorial wall chapter "+
  Math.max(1,S.wallChapter)+"/7 · "+
  Math.max(0,S.candlesOn)+"/14 candles lit, "+
  Math.max(0,S.platesOn)+"/10 name plates<br>"+
  "Radio dish north horizon · "+S.dishParts+
  " parts, slow slew "+(S.dish?"on":"off")+"<br>"+
  "Undo import: "+esc(undoText())+" · "+
  S.importsGuarded+" imports guarded, "+
  S.undos+" undone<br>"+
  "Laptop soak: "+esc(soakText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r61='returnPlate'>Return plate "+
  (S.returnPlate?"off":"on")+"</button>"+
  "<button data-r61='yard'>Yard sounds "+
  (S.yard?"off":"on")+"</button>"+
  "<button data-r61='dish'>Dish slew "+
  (S.dish?"off":"on")+"</button>"+
  "<button data-r61='undo'>Undo last import</button>"+
  "<button data-r61='copyreport'>Copy soak report</button>"+
  "<button data-r61='balanced'>Laptop balanced preset</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r61]").forEach(
  function(b){
   var act=b.getAttribute("data-r61");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="undo"){undoImport();return}
    if(act==="copyreport"){copyReport();return}
    if(act==="balanced"){
     if(window.DF53&&DF53.laptopBalanced)
      DF53.laptopBalanced();
     return;
    }
    S[act]=!S[act];storePrefs();
    if(act==="returnPlate"&&!S.returnPlate)
     hideReturnPlate();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"61"))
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
   var old=c.querySelector("#"+pair[1]+"61");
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

/* ===== R61 save trailer ===== */
function trailerData(){
 return {v:1,returnPlate:S.returnPlate,yard:S.yard,
  dish:S.dish,soak:S.soak,
  importsGuarded:S.importsGuarded,undos:S.undos,
  platesShown:S.platesShown};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["returnPlate","yard","dish","soak"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 ["importsGuarded","undos","platesShown"].forEach(
  function(k){
   if(typeof data[k]==="number"&&isFinite(data[k]))
    S[k]=clamp(Math.round(data[k]),0,1e6)});
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF60&&DF60.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 S.origImport=origImport;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R61~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R61~");
  var core=parts[0].replace(/\s+/g,"");
  /* snapshot the live run before it is replaced */
  var prevUndo=null,snapshotted=false;
  if(window.G&&G.playing&&!S.suppressSnapshot){
   try{
    prevUndo=localStorage.getItem(UNDO_KEY);
    var snap=origExport();
    if(snap&&snap.length>40){
     localStorage.setItem(UNDO_KEY,JSON.stringify({
      code:snap,at:Date.now(),day:G.day,
      phase:G.phase,chapter:chapterNow()}));
     snapshotted=true;
    }
   }catch(e){}
  }
  var ok=origImport(core);
  if(!ok){
   if(snapshotted){
    try{
     if(prevUndo==null)
      localStorage.removeItem(UNDO_KEY);
     else localStorage.setItem(UNDO_KEY,prevUndo);
    }catch(e){}
   }
   return ok;
  }
  if(snapshotted){S.importsGuarded++;storePrefs()}
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 61 trailer was corrupt and was skipped.",
     5600);
   }
  }
  refreshLoft();refreshWall();
  showReturnPlate();refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  wallTick(now);dishTick(now);
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF60&&
      DF60.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildLoft();buildWall();buildDish();
 soakTick();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.loft)buildLoft();
   if(!S.wall)buildWall();
   if(!S.dishGroup)buildDish();
   watchPanels();plateTick();
   refreshLoft();refreshWall();
   if(S.tick%4===0)yardSoundTick();
   if(S.tick%30===0)soakTick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest61/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("return-plate",function(){
  var fresh=returnPlateState({day:1,chapter:1,
   playing:true,enabled:true});
  var back=returnPlateState({day:4,chapter:2,
   playing:true,enabled:true});
  var off=returnPlateState({day:4,chapter:2,
   playing:true,enabled:false});
  var menu=returnPlateState({day:4,chapter:2,
   playing:false,enabled:true});
  return !fresh.show&&back.show&&!off.show&&
   !menu.show?
   "plate only for a loaded run past Day 1, "+
   "retires after 7s or 4 paces":false;
 });
 step("pigeon-loft-growth",function(){
  buildLoft();
  var l1=refreshLoft(0,1);
  var l4=refreshLoft(9,4);
  var l6=refreshLoft(30,6);
  refreshLoft();
  return l1.birds===0&&l4.birds===4&&
   l6.birds===8&&l6.parts>l4.parts&&
   l4.parts>l1.parts?
   "birds 0, 4, 8 with food; parts grow "+
   l1.parts+" to "+l4.parts+" to "+l6.parts:false;
 });
 step("memorial-wall-growth",function(){
  buildWall();
  var w1=refreshWall(0,1);
  var w4=refreshWall(60,4);
  var w7=refreshWall(700,7);
  refreshWall();
  return w1.candles===2&&w4.candles===8&&
   w7.candles===14&&w1.plates===0&&
   w4.plates===4&&w7.plates===10&&
   w7.parts>w4.parts&&w4.parts>w1.parts?
   "candles 2, 8, 14 by chapter; plates 0, 4, 10 "+
   "by kills; parts grow "+w1.parts+" to "+
   w4.parts+" to "+w7.parts:false;
 });
 step("radio-dish",function(){
  buildDish();
  return S.dishGroup&&S.dishParts>=45?
   S.dishParts+" parts north horizon, lathe "+
   "parabola, truss mount, feed tripod, slow slew":
   false;
 });
 step("undo-snapshot",function(){
  var before=localStorage.getItem(UNDO_KEY);
  var fake={code:"x".repeat(200),at:Date.now(),
   day:3,phase:"dusk",chapter:2};
  localStorage.setItem(UNDO_KEY,JSON.stringify(fake));
  var read=readUndo();
  var text=undoText();
  if(before==null)localStorage.removeItem(UNDO_KEY);
  else localStorage.setItem(UNDO_KEY,before);
  return read&&read.day===3&&/Day 3 dusk/.test(text)?
   "snapshot record roundtrips, prior snapshot "+
   "restored after the check":false;
 });
 step("heap-soak",function(){
  var t0=Date.now();
  var steady=soakStats([{at:t0,mb:200},
   {at:t0+1800000,mb:212}]);
  var swelling=soakStats([{at:t0,mb:200},
   {at:t0+1800000,mb:420}]);
  return steady.perHour===24&&
   swelling.perHour===440&&
   /steady/.test(steady.verdict)&&
   /swelling/.test(swelling.verdict)?
   "24 MB/h steady, 440 MB/h swelling; live: "+
   soakText():false;
 });
 step("export-chain-r61",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var markers=["~R40~","~R42~","~R45~","~R48~",
   "~R50~","~R51~","~R52~","~R53~","~R54~",
   "~R55~","~R56~","~R57~","~R58~","~R59~",
   "~R60~","~R61~"];
  return markers.every(function(m){
   return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R61 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 var el=document.createElement("pre");el.id="r61proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 61 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 61\n"+
  JSON.stringify(DF61.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF61={returnPlateState:returnPlateState,
 showReturnPlate:showReturnPlate,
 refreshLoft:refreshLoft,refreshWall:refreshWall,
 birdsFor:birdsFor,candlesFor:candlesFor,
 platesFor:platesFor,readUndo:readUndo,
 undoImport:undoImport,undoText:undoText,
 soakStats:soakStats,soakText:soakText,
 state:function(){
  return {ready:S.ready,
   returnPlate:S.returnPlate,plateOn:S.plateOn,
   platesShown:S.platesShown,
   loft:!!S.loft,loftParts:S.loftParts,
   loftChapter:S.loftChapter,birdsOn:S.birdsOn,
   wall:!!S.wall,wallParts:S.wallParts,
   wallChapter:S.wallChapter,
   candlesOn:S.candlesOn,platesOn:S.platesOn,
   dish:!!S.dishGroup,dishParts:S.dishParts,
   dishSlew:S.dish,
   undo:undoText(),
   importsGuarded:S.importsGuarded,undos:S.undos,
   soak:soakText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 62: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - HUD/play feel: hit-direction arcs. When you take damage
     a slim red arc flashes on a ring at screen centre,
     pointing at the nearest attacker; when the radio core
     takes damage a thinner orange arc points you toward
     the core. Both fade in under a second, never block
     input, and can be switched off in Settings.
   - Upgrades visible: a scrap forge on the east yard grows
     chimney, quench trough, lean-to roof and banner by
     chapter; ingots on its rack track your metal stock and
     the hearth glows after dusk.
   - World: a windmill on the south horizon, tapered stone
     tower with four lattice sails turning slowly, lit
     windows after dusk, hay bales and a cart at its foot.
   - Save: the keeper's ledger. One click downloads a plain
     text backup holding the run summary plus the full save
     code, so a run survives outside the browser profile.
   - Laptop: frame-trend watch. Frame times are sampled
     through the session; if the recent third runs much
     slower than the opening third (thermal soak on a
     laptop), one quiet suggestion offers the balanced
     preset. Nothing changes itself.
   - Atmosphere: recorded metal clinks near the forge only.
     No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 arcs:true,yard:true,sails:true,trend:true,
 lastHp:null,lastCore:null,
 arcPlayerAt:0,arcCoreAt:0,arcPlayerDeg:0,
 arcCoreDeg:0,hitsShown:0,coreHitsShown:0,
 forge:null,forgeParts:0,forgeStages:{},
 forgeChapter:-1,ingots:[],ingotsOn:-1,
 hearthMat:null,forgeLampMat:null,
 mill:null,millParts:0,sailPivot:null,
 millLampMat:null,sailAngle:0,lastAnimAt:0,
 ledgers:0,lastYardSoundAt:0,
 frameSamples:[],lastSampleAt:0,trendWarned:false,
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r62")||"null");
 if(p){
  ["arcs","yard","sails","trend"].forEach(
   function(k){if(p[k]===false)S[k]=false});
  ["hitsShown","coreHitsShown","ledgers"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r62",
  JSON.stringify({arcs:S.arcs,yard:S.yard,
   sails:S.sails,trend:S.trend,
   hitsShown:S.hitsShown,
   coreHitsShown:S.coreHitsShown,
   ledgers:S.ledgers}))}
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
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function resNow(k){
 var r=window.G&&G.res?G.res:window.RS;
 return r?Math.max(0,Number(r[k])||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}

/* ===== hit-direction arcs ===== */
/* Camera sits south of the player looking north, so north
   is screen-up and east is screen-right. */
function screenAngle(dx,dz){
 return Math.atan2(dx,-dz)*180/Math.PI;
}
function nearestZombie(x,z,maxDist){
 var list=(window.DF&&DF.zombies)||[];
 var best=null,bestD=maxDist||40;
 list.forEach(function(zo){
  if(!zo||zo.dead)return;
  var d=Math.hypot(zo.x-x,zo.z-z);
  if(d<bestD){bestD=d;best=zo}
 });
 return best;
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r62arcs{position:fixed;left:50%;top:50%;"+
 "width:168px;height:168px;"+
 "transform:translate(-50%,-50%);z-index:6;"+
 "pointer-events:none;opacity:0}"+
 "#r62arcs svg{width:100%;height:100%;"+
 "overflow:visible}"+
 "#r62coreLab{position:fixed;left:50%;top:50%;"+
 "transform:translate(-50%,52px);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "color:#e87832;font:700 10px 'IBM Plex Sans',"+
 "sans-serif;letter-spacing:.22em}";
 document.head.appendChild(st);
}
function arcEls(){
 var wrap=document.getElementById("r62arcs");
 if(!wrap){
  wrap=document.createElement("div");
  wrap.id="r62arcs";
  wrap.setAttribute("aria-hidden","true");
  wrap.innerHTML=
   "<svg viewBox='0 0 168 168'>"+
   "<circle id='r62arcCore' cx='84' cy='84' r='66' "+
   "fill='none' stroke='#e87832' stroke-width='4' "+
   "stroke-linecap='round' stroke-dasharray='52 363' "+
   "opacity='0'/>"+
   "<circle id='r62arcHit' cx='84' cy='84' r='78' "+
   "fill='none' stroke='#e05a3a' stroke-width='6' "+
   "stroke-linecap='round' stroke-dasharray='68 422' "+
   "opacity='0'/></svg>";
  document.body.appendChild(wrap);
  var lab=document.createElement("div");
  lab.id="r62coreLab";lab.textContent="CORE";
  document.body.appendChild(lab);
 }
 return {wrap:wrap,
  hit:document.getElementById("r62arcHit"),
  core:document.getElementById("r62arcCore"),
  lab:document.getElementById("r62coreLab")};
}
function setArc(el,deg,radius,dash){
 var arcDeg=dash/(2*Math.PI*radius)*360;
 el.setAttribute("transform","rotate("+
  (deg-90-arcDeg/2).toFixed(1)+" 84 84)");
}
function flashHit(deg){
 S.arcPlayerDeg=deg;S.arcPlayerAt=Date.now();
 S.hitsShown++;storePrefs();
}
function flashCore(deg){
 S.arcCoreDeg=deg;S.arcCoreAt=Date.now();
 S.coreHitsShown++;storePrefs();
}
function arcTick(){
 var els=arcEls();
 var now=Date.now();
 var hitAge=now-S.arcPlayerAt;
 var coreAge=now-S.arcCoreAt;
 var hitOn=S.arcs&&hitAge<900;
 var coreOn=S.arcs&&coreAge<1400;
 if(hitOn){
  setArc(els.hit,S.arcPlayerDeg,78,68);
  els.hit.setAttribute("opacity",
   (0.9*(1-hitAge/900)).toFixed(2));
 }else els.hit.setAttribute("opacity","0");
 if(coreOn){
  setArc(els.core,S.arcCoreDeg,66,52);
  els.core.setAttribute("opacity",
   (0.85*(1-coreAge/1400)).toFixed(2));
  els.lab.style.opacity=
   (0.9*(1-coreAge/1400)).toFixed(2);
 }else{
  els.core.setAttribute("opacity","0");
  els.lab.style.opacity="0";
 }
 els.wrap.style.opacity=(hitOn||coreOn)?"1":"0";
}
function damageWatch(){
 if(!window.G||!G.playing||!window.PL){
  S.lastHp=null;S.lastCore=null;return;
 }
 if(S.lastHp!=null&&PL.hp<S.lastHp-0.5&&S.arcs){
  var zo=nearestZombie(PL.x,PL.z,42);
  if(zo)flashHit(screenAngle(zo.x-PL.x,zo.z-PL.z));
 }
 if(S.lastCore!=null&&G.coreHP<S.lastCore-0.5&&
    S.arcs){
  /* point the keeper at the core itself (4,-3) */
  flashCore(screenAngle(4-PL.x,-3-PL.z));
 }
 S.lastHp=PL.hp;S.lastCore=G.coreHP;
}

/* ===== mesh helpers ===== */
function mat(name,hex,emissive){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r62bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r62cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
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
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== scrap forge: grows by chapter, ingots by metal */
function ingotsFor(metal){
 return clamp(Math.floor(metal/3),0,8);
}
function buildForge(){
 if(S.forge||!window.scene)return;
 var g=new BABYLON.TransformNode("r62forge",scene);
 var stone=mat("r62f_stone","#6b6e66"),
  darkStone=mat("r62f_dark","#4c4f49"),
  wood=mat("r62f_wood","#7a5c3a"),
  darkWood=mat("r62f_dwood","#54402a"),
  steel=mat("r62f_steel","#454e4a"),
  iron=mat("r62f_iron","#2e3436"),
  brass=mat("r62f_brass","#b08d4f"),
  olive=mat("r62f_olive","#5c6348"),
  red=mat("r62f_red","#94452e"),
  coal=mat("r62f_coal","#1d2124"),
  water=mat("r62f_water","#5d7d84");
 bx(g,0,.07,0,5.6,.14,4.4,
  mat("r62f_gravel","#6e6a5e"));
 /* chapter 1: hearth, anvil, bellows, coal pile */
 bx(g,-1.2,.75,-1.1,2.2,1.5,1.5,stone);
 bx(g,-1.2,1.62,-1.1,2.4,.24,1.7,darkStone);
 S.hearthMat=mat("r62f_hearth","#8a4a2c","#000000");
 bx(g,-1.2,.95,-.28,1.3,.95,.14,S.hearthMat);
 bx(g,-1.2,.42,-.2,1.5,.16,.5,iron);
 [[-2.05],[ -.35]].forEach(function(p){
  bx(g,p[0],.5,-.1,.14,1.0,.14,steel)});
 var bel=bx(g,-2.75,1.05,-1.1,.9,.55,1.2,darkWood);
 bel.rotation.z=.18;
 segment(g,[-2.45,1.0,-1.1],[-2.1,.95,-1.1],.12,
  iron);
 bx(g,-3.35,1.35,-1.1,.1,.1,1.0,wood);
 cy(g,.55,.5,.55,.62,1.0,darkWood,10);
 bx(g,.55,1.14,.55,1.25,.3,.45,steel);
 var horn=cy(g,1.32,1.14,.55,.34,.62,steel,10,.08);
 horn.rotation.z=Math.PI/2;
 bx(g,.55,1.36,.55,.7,.14,.34,iron);
 cy(g,2.25,.42,-1.25,1.5,.85,coal,11,.5);
 cy(g,2.9,.3,-.35,.85,.6,coal,10,.3);
 bx(g,1.85,.32,1.15,.95,.5,.75,wood);
 cy(g,-2.6,.45,1.25,.72,.9,olive,12);
 /* ingot rack: fills with metal stock */
 bx(g,1.15,.95,1.75,2.6,.12,.7,darkWood);
 bx(g,.05,.48,1.75,.14,.95,.6,darkWood);
 bx(g,2.25,.48,1.75,.14,.95,.6,darkWood);
 S.ingots=[];
 for(var i=0;i<8;i++){
  var ing=bx(g,.28+(i%4)*.58,1.12+
   Math.floor(i/4)*.24,1.75,.48,.2,.34,
   i%2?brass:steel);
  ing.rotation.y=(i%3-1)*.14;
  S.ingots.push(ing);
 }
 /* chapter 2: chimney with hood */
 var st2=stageNode(g,"r62forge_ch2");
 cy(st2,-1.2,3.1,-1.35,.85,3.0,stone,12,.65);
 cy(st2,-1.2,4.75,-1.35,1.05,.35,darkStone,12);
 var hood=cy(st2,-1.2,2.05,-.75,1.9,.8,iron,4,.7);
 hood.rotation.y=Math.PI/4;
 S.forgeStages[2]=st2;
 /* chapter 3: quench trough and tool rack */
 var st3=stageNode(g,"r62forge_ch3");
 bx(st3,-.4,.42,1.55,1.9,.75,.8,darkWood);
 bx(st3,-.4,.84,1.55,1.7,.1,.62,water);
 bx(st3,2.7,1.15,.85,.14,2.3,.14,darkWood);
 bx(st3,2.7,1.15,1.95,.14,2.3,.14,darkWood);
 segment(st3,[2.7,2.05,.8],[2.7,2.05,2.0],.07,steel);
 [.95,1.25,1.55,1.85].forEach(function(z,i){
  segment(st3,[2.7,2.0,z],[2.62,1.25,z],.05,wood);
  bx(st3,2.62,1.18,z,.2,.3,.12,i%2?iron:steel);
 });
 S.forgeStages[3]=st3;
 /* chapter 4: lean-to roof on posts */
 var st4=stageNode(g,"r62forge_ch4");
 [[-2.9,-2.0],[2.9,-2.0],[-2.9,2.3],[2.9,2.3]]
  .forEach(function(p){
   bx(st4,p[0],1.85,p[1],.18,3.7,.18,darkWood)});
 var roof=bx(st4,0,3.95,.15,6.6,.14,5.4,red);
 roof.rotation.x=.13;
 for(var rb=0;rb<5;rb++)
  bx(st4,-2.6+rb*1.3,4.06,.15,.16,.1,5.4,darkWood)
   .rotation.x=.13;
 S.forgeStages[4]=st4;
 /* chapter 5: banner and hanging lantern */
 var st5=stageNode(g,"r62forge_ch5");
 bx(st5,0,4.35,2.32,5.8,.75,.07,
  mat("r62f_cream","#ddd6c2"));
 bx(st5,-2.2,4.35,2.37,1.4,.75,.04,red);
 S.forgeLampMat=mat("r62f_lamp","#f2d49a","#000000");
 segment(st5,[0,3.8,1.6],[0,3.15,1.6],.05,iron);
 bx(st5,0,2.9,1.6,.36,.5,.36,iron);
 bx(st5,0,2.9,1.6,.24,.34,.24,S.forgeLampMat);
 S.forgeStages[5]=st5;
 g.position.set(17.4,0,-4.2);
 g.rotation.y=-.55;
 finish(g);
 S.forge=g;
 refreshForge();
}
function refreshForge(forceMetal,forceChapter){
 if(!S.forge)return {parts:0,ingots:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var metal=forceMetal!=null?forceMetal:resNow("metal");
 [2,3,4,5].forEach(function(n){
  if(S.forgeStages[n])
   S.forgeStages[n].setEnabled(chapter>=n);
 });
 var ingots=ingotsFor(metal);
 S.ingots.forEach(function(m,i){
  m.setEnabled(i<ingots)});
 S.forgeChapter=chapter;S.ingotsOn=ingots;
 S.forgeParts=countVisible(S.forge);
 return {parts:S.forgeParts,ingots:ingots,
  chapter:chapter};
}
function forgeTick(now){
 var on=isDark()&&!extrasOff();
 if(S.hearthMat){
  var flick=on?(reducedMotion()?1:
   .85+Math.sin(now/170)*.1+
   Math.sin(now/61)*.07):.25;
  S.hearthMat.emissiveColor=new BABYLON.Color3(
   1.05*flick,.45*flick,.14*flick);
 }
 if(S.forgeLampMat)
  S.forgeLampMat.emissiveColor=on?
   new BABYLON.Color3(.95,.68,.32):
   new BABYLON.Color3(0,0,0);
 if(S.millLampMat)
  S.millLampMat.emissiveColor=on?
   new BABYLON.Color3(.9,.64,.3):
   new BABYLON.Color3(0,0,0);
}

/* ===== windmill: south horizon landmark ===== */
function buildMill(){
 if(S.mill||!window.scene)return;
 var g=new BABYLON.TransformNode("r62mill",scene);
 var stone=mat("r62m_stone","#8a8d84"),
  pale=mat("r62m_pale","#cfd2c6"),
  wood=mat("r62m_wood","#7a5c3a"),
  darkWood=mat("r62m_dwood","#54402a"),
  steel=mat("r62m_steel","#454e4a"),
  dark=mat("r62m_dark","#23282a"),
  rust=mat("r62m_rust","#7a4a34"),
  hay=mat("r62m_hay","#b39a5e"),
  rock=mat("r62m_rock","#5d6058"),
  cream=mat("r62m_cream","#ddd6c2");
 [[0,0,36,3.0],[13,7,19,2.0],[-14,6,21,2.3],
  [7,-11,17,1.8],[-9,-12,18,2.0]].forEach(
  function(r,i){
   var m=bx(g,r[0],r[3]/2-.5,r[1],r[2],r[3],
    r[2]*.8,rock,i*.4);
   m.rotation.z=(i%3-1)*.05;
  });
 cy(g,0,1.2,0,17,.7,stone,24);
 /* tapered tower, cap, balcony */
 cy(g,0,9.5,0,8.6,17,pale,18,5.6);
 cy(g,0,3.2,0,9.4,.8,stone,18);
 cy(g,0,12.4,0,7.0,.55,stone,18);
 cy(g,0,18.9,0,6.4,2.4,darkWood,14,2.2);
 cy(g,0,20.6,0,.5,1.4,steel,8);
 cy(g,0,15.6,0,9.6,.35,darkWood,20);
 for(var bp=0;bp<12;bp++){
  var ba=bp/12*Math.PI*2;
  bx(g,Math.cos(ba)*4.6,16.35,Math.sin(ba)*4.6,
   .12,1.2,.12,wood);
 }
 var rail=BABYLON.MeshBuilder.CreateTorus("r62rail",
  {diameter:9.3,thickness:.14,tessellation:32},scene);
 rail.position.y=16.95;rail.rotation.x=Math.PI/2;
 rail.material=wood;rail.parent=g;
 rail.isPickable=false;
 /* door and windows */
 bx(g,0,2.6,4.28,1.7,3.6,.22,darkWood);
 bx(g,0,4.75,4.34,2.1,.4,.24,stone);
 S.millLampMat=mat("r62m_lamp","#f2d49a","#000000");
 [[0,8.2,3.78],[0,13.8,3.16],
  [-3.1,10.6,2.2],[3.1,10.6,2.2]].forEach(
  function(p,i){
   var win=bx(g,p[0],p[1],p[2],1.05,1.5,.18,
    S.millLampMat);
   win.rotation.y=i<2?0:(i===2?-.95:.95);
   bx(g,p[0],p[1]+.85,p[2],1.3,.22,.26,stone)
    .rotation.y=win.rotation.y;
  });
 /* sails: four lattice arms on a hub */
 var pivot=new BABYLON.TransformNode("r62sails",scene);
 pivot.parent=g;pivot.position.set(0,17.6,3.9);
 var hub=cy(pivot,0,0,.4,1.7,1.6,rust,12);
 hub.rotation.x=Math.PI/2;
 segment(g,[0,17.6,2.2],[0,17.6,4.1],.55,darkWood);
 for(var sI=0;sI<4;sI++){
  var arm=new BABYLON.TransformNode("r62arm",scene);
  arm.parent=pivot;arm.rotation.z=sI*Math.PI/2+.4;
  bx(arm,.55,6.2,.55,.34,12.4,.34,darkWood);
  bx(arm,2.15,8.6,.55,.2,8.6,.2,wood);
  for(var bar=0;bar<6;bar++)
   bx(arm,1.35,4.9+bar*1.55,.55,1.9,.16,.14,wood);
  var cloth=bx(arm,1.35,10.9,.5,1.75,3.4,.07,cream);
  cloth.rotation.y=.06;
 }
 S.sailPivot=pivot;
 /* tail pole, ladder, fence, hay, cart, sacks */
 segment(g,[0,17.2,-3.2],[0,7.5,-13.5],.34,darkWood);
 segment(g,[-2.6,15.4,-2.6],[-6.5,6.5,-11],.16,steel);
 segment(g,[2.6,15.4,-2.6],[6.5,6.5,-11],.16,steel);
 cy(g,6.5,3.4,-12.5,1.1,.5,rust,12);
 for(var ld=0;ld<7;ld++)
  bx(g,4.9,.9+ld*1.05,3.4-ld*.12,1.1,.12,.12,wood);
 bx(g,4.42,4.2,3.0,.12,7.6,.12,wood);
 bx(g,5.38,4.2,3.0,.12,7.6,.12,wood);
 for(var fp=0;fp<9;fp++)
  bx(g,-15+fp*3.7,.85,12.5,.18,1.7,.18,wood);
 segment(g,[-15,1.45,12.5],[14.6,1.45,12.5],.08,
  wood);
 [[-8.5,8.5],[9.5,7.5],[12,10.5]].forEach(
  function(p){
   var bale=cy(g,p[0],1.05,p[1],2.1,1.7,hay,14);
   bale.rotation.z=Math.PI/2;
   bale.rotation.y=p[0]*.1;
  });
 var cart=stageNode(g,"r62cart");
 cart.position.set(-10.5,0,4.5);cart.rotation.y=.7;
 bx(cart,0,1.35,0,4.6,.3,2.3,wood);
 bx(cart,0,1.95,1.08,4.6,.95,.16,darkWood);
 bx(cart,0,1.95,-1.08,4.6,.95,.16,darkWood);
 bx(cart,-2.22,1.95,0,.16,.95,2.3,darkWood);
 [[-1.5,1.25],[1.5,1.25],[-1.5,-1.25],
  [1.5,-1.25]].forEach(function(p){
   var wheel=cy(cart,p[0],.95,p[1],1.9,.24,
    darkWood,14);
   wheel.rotation.x=Math.PI/2;
  });
 segment(cart,[2.3,1.2,.6],[5.2,.5,.9],.14,wood);
 segment(cart,[2.3,1.2,-.6],[5.2,.5,-.9],.14,wood);
 [[-.9,.3],[.6,-.4],[1.4,.45]].forEach(function(p){
  cy(cart,p[0],2.15,p[1],1.05,1.15,cream,10,.7)});
 [[5.8,4.2],[7.0,3.4],[-6.2,5.6]].forEach(
  function(p,i){
   bx(g,p[0],.75,p[1],1.5,1.5,1.5,i%2?wood:rust,
    i*.5);
  });
 g.position.set(36,0,140);
 g.rotation.y=2.92;
 finish(g);
 S.mill=g;
 S.millParts=g.getChildMeshes().length;
}
function millTick(now){
 if(!S.sailPivot)return;
 var dt=S.lastAnimAt?Math.min(.1,
  (now-S.lastAnimAt)/1000):0;
 S.lastAnimAt=now;
 if(S.sails&&!reducedMotion()&&!extrasOff()){
  S.sailAngle=(S.sailAngle+dt*.14)%(Math.PI*2);
  S.sailPivot.rotation.z=S.sailAngle;
 }
}

/* ===== keeper's ledger: downloadable run backup ===== */
function chainMarkers(code){
 var found=[];
 var re=/(~R\d+~)/g,m;
 while((m=re.exec(code||""))!==null)
  if(found.indexOf(m[1])<0)found.push(m[1]);
 return found;
}
function ledgerText(code){
 var g=window.G||{};
 var res=g.res||{};
 var lines=[
  "DEAD FREQUENCY - KEEPER'S LEDGER",
  "Written "+new Date().toISOString(),
  "",
  "Day "+(g.day||1)+" · "+(g.phase||"day")+
   " · Chapter "+chapterNow(),
  "Core "+Math.ceil(g.coreHP||0)+"/"+
   (g.coreMax||0)+" · Kills "+(g.kills||0)+
   " · Looted "+(g.lootCount||0)+
   " · Built "+(g.builtCount||0),
  "Resources: scrap "+(res.scrap||0)+
   ", wood "+(res.wood||0)+
   ", metal "+(res.metal||0)+
   ", elec "+(res.elec||0)+
   ", fuel "+(res.fuel||0)+
   ", food "+(res.food||0)+
   ", water "+(res.water||0)+
   ", meds "+(res.meds||0)+
   ", ammo "+(res.ammo||0)+
   ", caps "+(res.caps||0),
  "Difficulty "+(g.difficulty||"survivor")+
   " · Quality "+(g.quality||"med"),
  "",
  "Save code below ("+(code?code.length:0)+
   " chars, trailers "+
   chainMarkers(code).join(" ")+").",
  "Paste it into Load Save Code to restore this run.",
  "",
  code||"(no code: save chain not ready)"
 ];
 return lines.join("\n");
}
function downloadLedger(){
 if(!window.DF||!DF.exportSave){
  toast("<b>Ledger:</b> save chain not ready.",4200);
  return false;
 }
 var code=DF.exportSave();
 var text=ledgerText(code);
 try{
  var blob=new Blob([text],{type:"text/plain"});
  var url=URL.createObjectURL(blob);
  var a=document.createElement("a");
  a.href=url;
  a.download="dead-frequency-day"+
   (window.G?G.day:1)+"-ledger.txt";
  document.body.appendChild(a);
  a.click();a.remove();
  setTimeout(function(){
   URL.revokeObjectURL(url)},4000);
 }catch(e){
  toast("<b>Ledger download failed</b> in this "+
   "browser.",4800);
  return false;
 }
 S.ledgers++;storePrefs();
 playSample("paper1",.3);
 toast("<b>Keeper's ledger saved.</b> Run summary "+
  "plus full save code, outside the browser.",5200);
 refreshSections();
 return true;
}

/* ===== laptop frame-trend watch ===== */
function trendStats(samples){
 var arr=(samples||[]).filter(function(s){
  return s&&typeof s.ms==="number"&&s.ms>0});
 if(arr.length<30)return {n:arr.length,early:0,
  late:0,pct:0,minutes:0,
  verdict:"trend watch warming up"};
 var third=Math.floor(arr.length/3);
 var avg=function(list){
  return list.reduce(function(a,s){
   return a+s.ms},0)/list.length};
 var early=avg(arr.slice(0,third));
 var late=avg(arr.slice(arr.length-third));
 var pct=early>0?Math.round(
  (late-early)/early*100):0;
 var minutes=Math.round(
  (arr[arr.length-1].at-arr[0].at)/60000);
 var verdict=pct<=10?"frame pace holding":
  pct<=30?"frame pace slipping a little":
  pct<=60?"frame pace degrading, laptop warming up":
  "frame pace badly degraded, balanced preset advised";
 return {n:arr.length,
  early:Math.round(early*10)/10,
  late:Math.round(late*10)/10,
  pct:pct,minutes:minutes,verdict:verdict};
}
function trendText(){
 var st=trendStats(S.frameSamples);
 if(st.n<30)return st.verdict+" ("+st.n+
  " samples)";
 return st.early+"ms to "+st.late+"ms ("+
  (st.pct>=0?"+":"")+st.pct+"% over "+
  st.minutes+"m, "+st.verdict+")";
}
function trendTick(now,delta){
 if(!S.trend||!delta||delta>250)return;
 if(now-S.lastSampleAt<250)return;
 S.lastSampleAt=now;
 S.frameSamples.push({at:Date.now(),ms:delta});
 while(S.frameSamples.length>1200)
  S.frameSamples.shift();
 if(S.trendWarned||S.frameSamples.length<720)
  return;
 var st=trendStats(S.frameSamples);
 if(st.pct>30&&window.G&&G.playing&&
    G.quality==="high"){
  S.trendWarned=true;
  toast("<b>Laptop trend:</b> frames have slowed "+
   st.pct+"% since this session settled. The "+
   "balanced preset in Settings will ease it.",7000);
 }
}
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;
   ta.style.cssText="position:fixed;opacity:0";
   document.body.appendChild(ta);
   ta.select();
   var ok=document.execCommand("copy");
   ta.remove();
   return !!ok;
  }catch(e){return false}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(text)
   .then(function(){return true})
   .catch(function(){return fallback()});
 }
 return Promise.resolve(fallback());
}
function copyReport(){
 return copyText("Dead Frequency laptop trend report\n"+
  trendText()+"\nQuality "+
  (window.G?G.quality:"?")+
  "\nLedgers written "+S.ledgers)
  .then(function(ok){
   if(ok){
    toast("<b>Trend report copied.</b>",3800);
    playSample("ui-click1",.3);
   }
   return ok;
  });
}
function yardSoundTick(){
 if(!S.yard||!window.G||!G.playing||!window.PL)
  return;
 if(G.phase!=="day")return;
 if(Date.now()-S.lastYardSoundAt<90000)return;
 if(Math.random()>.02)return;
 if(Math.hypot(PL.x-17.4,PL.z+4.2)>=14)return;
 S.lastYardSoundAt=Date.now();
 playSample(Math.random()<.5?"clink1":"hitmetal",
  .12);
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 return "<div id='"+idPrefix+"62' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>HIT ARCS · FORGE · WINDMILL · "+
  "ROUND 62</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Hit arcs "+(S.arcs?"ON":"OFF")+" · "+
  S.hitsShown+" hits, "+S.coreHitsShown+
  " core warnings shown<br>"+
  "Scrap forge chapter "+
  Math.max(1,S.forgeChapter)+"/7 · "+
  Math.max(0,S.ingotsOn)+"/8 ingots racked<br>"+
  "Windmill south horizon · "+S.millParts+
  " parts, sails "+(S.sails?"turning":"still")+"<br>"+
  "Keeper's ledger: "+S.ledgers+
  " written (run summary plus save code)<br>"+
  "Laptop frame trend: "+esc(trendText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r62='arcs'>Hit arcs "+
  (S.arcs?"off":"on")+"</button>"+
  "<button data-r62='yard'>Yard sounds "+
  (S.yard?"off":"on")+"</button>"+
  "<button data-r62='sails'>Windmill sails "+
  (S.sails?"off":"on")+"</button>"+
  "<button data-r62='ledger'>Download ledger</button>"+
  "<button data-r62='copyreport'>Copy trend report</button>"+
  "<button data-r62='balanced'>Laptop balanced preset</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r62]").forEach(
  function(b){
   var act=b.getAttribute("data-r62");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="ledger"){downloadLedger();return}
    if(act==="copyreport"){copyReport();return}
    if(act==="balanced"){
     if(window.DF53&&DF53.laptopBalanced)
      DF53.laptopBalanced();
     return;
    }
    S[act]=!S[act];storePrefs();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"62"))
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
   var old=c.querySelector("#"+pair[1]+"62");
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

/* ===== R62 save trailer ===== */
function trailerData(){
 return {v:1,arcs:S.arcs,yard:S.yard,
  sails:S.sails,trend:S.trend,
  hitsShown:S.hitsShown,
  coreHitsShown:S.coreHitsShown,
  ledgers:S.ledgers};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["arcs","yard","sails","trend"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 ["hitsShown","coreHitsShown","ledgers"].forEach(
  function(k){
   if(typeof data[k]==="number"&&isFinite(data[k]))
    S[k]=clamp(Math.round(data[k]),0,1e6)});
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF61&&DF61.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R62~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R62~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 62 trailer was corrupt and was skipped.",
     5600);
   }
  }
  S.lastHp=null;S.lastCore=null;
  refreshForge();refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function animate(now){
 requestAnimationFrame(animate);
 var delta=S._lastFrameAt?now-S._lastFrameAt:0;
 S._lastFrameAt=now;
 if(!S.ready||document.hidden)return;
 S.frame++;
 try{
  arcTick();millTick(now);
  if(delta)trendTick(now,delta);
 }catch(e){S.errors++}
 if(extrasOff()&&(S.frame%3))return;
 try{forgeTick(now)}catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF61&&
      DF61.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildForge();buildMill();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.forge)buildForge();
   if(!S.mill)buildMill();
   watchPanels();damageWatch();
   refreshForge();
   if(S.tick%4===0)yardSoundTick();
  }catch(e){S.errors++}
 },500);
 /* damage arcs need a faster watch than the yard tick */
 setInterval(function(){
  try{damageWatch()}catch(e){S.errors++}
 },120);
 if(/proof=playtest62/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("hit-arc-angles",function(){
  var north=Math.round(screenAngle(0,-5));
  var east=Math.round(screenAngle(5,0));
  var south=Math.round(screenAngle(0,5));
  var west=Math.round(screenAngle(-5,0));
  return north===0&&east===90&&
   Math.abs(south)===180&&west===-90?
   "attacker north 0, east 90, south 180, "+
   "west -90 on the ring":false;
 });
 step("forge-growth",function(){
  buildForge();
  var f1=refreshForge(0,1);
  var f4=refreshForge(12,4);
  var f6=refreshForge(40,6);
  refreshForge();
  return f1.ingots===0&&f4.ingots===4&&
   f6.ingots===8&&f6.parts>f4.parts&&
   f4.parts>f1.parts?
   "ingots 0, 4, 8 with metal; parts grow "+
   f1.parts+" to "+f4.parts+" to "+f6.parts:false;
 });
 step("windmill",function(){
  buildMill();
  return S.mill&&S.millParts>=55&&S.sailPivot?
   S.millParts+" parts south horizon, tapered "+
   "tower, four lattice sails, balcony, cart":false;
 });
 step("keepers-ledger",function(){
  var code="abc~R61~xyz~R62~pdq";
  var text=ledgerText(code);
  var markers=chainMarkers(code);
  return /KEEPER'S LEDGER/.test(text)&&
   text.indexOf(code)>=0&&
   markers.length===2&&
   /Day \d+/.test(text)?
   "ledger carries summary, full code and "+
   markers.join(" ")+" trailer list":false;
 });
 step("frame-trend",function(){
  var t0=Date.now(),steady=[],degrading=[];
  for(var i=0;i<90;i++){
   steady.push({at:t0+i*4000,ms:16+(i%3)});
   degrading.push({at:t0+i*4000,
    ms:i<30?16:i<60?20:26});
  }
  var a=trendStats(steady),b=trendStats(degrading);
  return Math.abs(a.pct)<=10&&b.pct>=55&&
   /holding/.test(a.verdict)&&
   /degrading|degraded/.test(b.verdict)?
   "steady "+a.pct+"%, degrading +"+b.pct+
   "% flagged; live: "+trendText():false;
 });
 step("export-chain-r62",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var markers=["~R40~","~R42~","~R45~","~R48~",
   "~R50~","~R51~","~R52~","~R53~","~R54~",
   "~R55~","~R56~","~R57~","~R58~","~R59~",
   "~R60~","~R61~","~R62~"];
  return markers.every(function(m){
   return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R62 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 var el=document.createElement("pre");el.id="r62proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 62 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 62\n"+
  JSON.stringify(DF62.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF62={screenAngle:screenAngle,
 flashHit:flashHit,flashCore:flashCore,
 refreshForge:refreshForge,ingotsFor:ingotsFor,
 ledgerText:ledgerText,downloadLedger:downloadLedger,
 chainMarkers:chainMarkers,
 trendStats:trendStats,trendText:trendText,
 state:function(){
  return {ready:S.ready,
   arcs:S.arcs,hitsShown:S.hitsShown,
   coreHitsShown:S.coreHitsShown,
   forge:!!S.forge,forgeParts:S.forgeParts,
   forgeChapter:S.forgeChapter,ingotsOn:S.ingotsOn,
   mill:!!S.mill,millParts:S.millParts,
   sails:S.sails,
   sailAngle:+S.sailAngle.toFixed(3),
   ledgers:S.ledgers,
   trend:trendText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 63: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - HUD/start: the remedy whisper. Instead of stacking
     warnings, one slim line appears only when something
     needs doing, names the single most urgent problem and
     the exact key that fixes it (7 eat, 8 drink, 9 heal),
     then retires itself the moment it is resolved. A new
     keeper learns the keys when they matter, not upfront.
   - Upgrades visible: a glasshouse on the west yard grows
     glass, roof vents, a water butt, grow lights and a
     banner by chapter; crop rows fill and empty with your
     food stock, and the lamps glow after dusk.
   - World: an abandoned drive-in cinema on the south-west
     horizon, big screen, speaker posts, projector booth
     and parked cars; the screen holds a faint static glow
     after dusk.
   - Save: save-code parts. The full code can be copied in
     numbered, checksummed chunks for places with message
     length limits, and pasted parts can be verified and
     rejoined before import.
   - Laptop: render-pixel budget. Reads the real canvas
     size and pixel ratio, classifies the load for a laptop
     GPU, and offers the balanced preset. Nothing changes
     itself.
   - Atmosphere: recorded leaves near the glasshouse only.
     No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 whisper:true,yard:true,screen:true,
 whispersShown:0,lastWhisperKey:"",
 house:null,houseParts:0,houseStages:{},
 houseChapter:-1,crops:[],cropsOn:-1,
 growMat:null,
 drive:null,driveParts:0,screenMat:null,
 marqueeMat:null,
 chunksCopied:0,chunkIdx:0,chunkCodeHash:"",
 lastYardSoundAt:0,
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r63")||"null");
 if(p){
  ["whisper","yard","screen"].forEach(
   function(k){if(p[k]===false)S[k]=false});
  ["whispersShown","chunksCopied"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r63",
  JSON.stringify({whisper:S.whisper,yard:S.yard,
   screen:S.screen,whispersShown:S.whispersShown,
   chunksCopied:S.chunksCopied}))}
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
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function resNow(k){
 var r=window.G&&G.res?G.res:window.RS;
 return r?Math.max(0,Number(r[k])||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}

/* ===== remedy whisper: one urgent line, exact key ===== */
function conditionFor(v){
 v=v||{};
 var hp=v.hp==null?100:v.hp,
  maxhp=v.maxhp||100,
  hunger=v.hunger==null?100:v.hunger,
  thirst=v.thirst==null?100:v.thirst,
  infection=v.infection||0,
  bleeding=v.bleeding||0;
 if(bleeding>0)return {key:"bleeding",sev:3,
  text:"Bleeding",
  remedy:(v.meds>0?"press 9 to use meds":
   "find meds or the med bay")};
 if(hp<=25)return {key:"critical",sev:3,
  text:"Condition critical",
  remedy:(v.meds>0?"press 9 to heal":
   "get home and heal")};
 if(infection>45)return {key:"infection",sev:3,
  text:"Infection "+Math.floor(infection)+"%",
  remedy:"antibiotics or the med bay"};
 if(thirst<25)return {key:"thirst",sev:2,
  text:"Thirsty",
  remedy:(v.water>0?"press 8 to drink":
   "find water")};
 if(hunger<25)return {key:"hunger",sev:2,
  text:"Hungry",
  remedy:(v.food>0?"press 7 to eat":
   "find food")};
 if(infection>20)return {key:"infection2",sev:2,
  text:"Infection rising",
  remedy:"purge it soon"};
 if(hp<maxhp*.5)return {key:"hurt",sev:1,
  text:"Hurt",
  remedy:(v.meds>0?"press 9 when safe":
   "rest or find meds")};
 if(thirst<40)return {key:"thirst2",sev:1,
  text:"Getting thirsty",
  remedy:(v.water>0?"press 8 to drink":
   "carry water")};
 if(hunger<40)return {key:"hunger2",sev:1,
  text:"Getting hungry",
  remedy:(v.food>0?"press 7 to eat":
   "carry food")};
 return null;
}
function liveCondition(){
 if(!window.PL)return null;
 return conditionFor({hp:PL.hp,maxhp:PL.maxhp,
  hunger:PL.hunger,thirst:PL.thirst,
  infection:PL.infection,bleeding:PL.bleeding,
  food:resNow("food"),water:resNow("water"),
  meds:resNow("meds")});
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r63whisper{position:fixed;left:50%;"+
 "bottom:calc(104px + max(env(safe-area-inset-bottom,0px),"+
 "var(--bottom-padding,0px)));"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .35s;white-space:nowrap;"+
 "background:rgba(16,30,35,.88);"+
 "border:1px solid rgba(184,201,191,.35);"+
 "padding:6px 14px;color:#e6d8b8;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.14em;text-transform:uppercase}"+
 "#r63whisper b{color:#ffc572}"+
 "#r63whisper.sev2{border-color:rgba(232,120,50,.7)}"+
 "#r63whisper.sev3{border-color:rgba(224,90,58,.9);"+
 "color:#f0c9b8}";
 document.head.appendChild(st);
}
function whisperEl(){
 var el=document.getElementById("r63whisper");
 if(!el){
  el=document.createElement("div");
  el.id="r63whisper";
  el.setAttribute("aria-hidden","true");
  document.body.appendChild(el);
 }
 return el;
}
function whisperTick(){
 var el=whisperEl();
 var on=S.whisper&&window.G&&G.playing&&
  !G.sheetOpen&&!G.modalOpen;
 var c=on?liveCondition():null;
 if(!c){
  el.style.opacity="0";
  S.lastWhisperKey="";
  return;
 }
 if(c.key!==S.lastWhisperKey){
  S.lastWhisperKey=c.key;
  S.whispersShown++;storePrefs();
 }
 el.className="sev"+c.sev;
 el.innerHTML=esc(c.text)+" &middot; <b>"+
  esc(c.remedy)+"</b>";
 el.style.opacity=c.sev===1?".82":"1";
}

/* ===== mesh helpers ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r63bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r63cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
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
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== glasshouse: grows by chapter, crops by food ==== */
function cropsFor(food){
 return clamp(Math.floor(food/2),0,12);
}
function buildHouse(){
 if(S.house||!window.scene)return;
 var g=new BABYLON.TransformNode("r63house",scene);
 var wood=mat("r63h_wood","#7a5c3a"),
  darkWood=mat("r63h_dwood","#54402a"),
  steel=mat("r63h_steel","#454e4a"),
  iron=mat("r63h_iron","#2e3436"),
  soil=mat("r63h_soil","#3a2f24"),
  leaf=mat("r63h_leaf","#5c7a3e"),
  leaf2=mat("r63h_leaf2","#7a9a4a"),
  stone=mat("r63h_stone","#6b6e66"),
  cream=mat("r63h_cream","#ddd6c2"),
  red=mat("r63h_red","#94452e"),
  water=mat("r63h_water","#5d7d84"),
  glass=mat("r63h_glass","#b8d4d8",null,.26);
 bx(g,0,.07,0,7.4,.14,5.6,
  mat("r63h_gravel","#6e6a5e"));
 /* chapter 1: frame, beds, door, tools */
 [[-3.1,-2.2],[3.1,-2.2],[-3.1,2.2],[3.1,2.2],
  [-3.1,0],[3.1,0]].forEach(function(p){
   bx(g,p[0],1.35,p[1],.18,2.7,.18,darkWood)});
 segment(g,[-3.1,2.7,-2.2],[0,3.9,-2.2],.14,darkWood);
 segment(g,[3.1,2.7,-2.2],[0,3.9,-2.2],.14,darkWood);
 segment(g,[-3.1,2.7,2.2],[0,3.9,2.2],.14,darkWood);
 segment(g,[3.1,2.7,2.2],[0,3.9,2.2],.14,darkWood);
 bx(g,0,3.9,0,.18,.18,4.8,darkWood);
 bx(g,-3.1,2.7,0,.14,.14,4.6,darkWood);
 bx(g,3.1,2.7,0,.14,.14,4.6,darkWood);
 bx(g,0,1.15,2.24,1.1,2.3,.1,wood);
 bx(g,.42,1.15,2.32,.12,.12,.12,iron);
 /* two soil beds with twelve crop clumps */
 [-1.7,1.7].forEach(function(x){
  bx(g,x,.32,0,2.2,.64,4.2,darkWood);
  bx(g,x,.68,0,2.0,.12,4.0,soil);
 });
 S.crops=[];
 for(var i=0;i<12;i++){
  var cx=i<6?-1.7:1.7, cz=-1.65+(i%6)*.66;
  var clump=stageNode(g,"r63crop");
  clump.position.set(cx,.74,cz);
  cy(clump,0,.28,0,.5,.56,i%2?leaf:leaf2,8,.16);
  var l1=bx(clump,0,.62,0,.72,.08,.3,leaf2);
  l1.rotation.z=.5;
  var l2=bx(clump,0,.62,0,.3,.08,.72,leaf);
  l2.rotation.x=.5;
  S.crops.push(clump);
 }
 bx(g,2.85,.5,-1.9,.8,1.0,.8,wood);
 cy(g,-2.8,.42,1.85,.62,.85,steel,10);
 segment(g,[-2.95,.1,1.5],[-2.7,1.5,1.35],.07,wood);
 bx(g,-2.68,1.58,1.34,.3,.2,.06,iron);
 /* chapter 2: glass panes */
 var st2=stageNode(g,"r63house_ch2");
 var roofL=bx(st2,-1.58,3.32,0,3.5,.06,4.5,glass);
 roofL.rotation.z=.36;
 var roofR=bx(st2,1.58,3.32,0,3.5,.06,4.5,glass);
 roofR.rotation.z=-.36;
 bx(st2,-3.14,1.45,0,.06,2.6,4.4,glass);
 bx(st2,3.14,1.45,0,.06,2.6,4.4,glass);
 bx(st2,-1.95,1.45,2.24,2.2,2.6,.06,glass);
 bx(st2,1.95,1.45,2.24,2.2,2.6,.06,glass);
 bx(st2,0,1.45,-2.24,6.1,2.6,.06,glass);
 [-1.5,0,1.5].forEach(function(z){
  bx(st2,-3.16,1.45,z,.08,2.6,.1,steel);
  bx(st2,3.16,1.45,z,.08,2.6,.1,steel);
 });
 S.houseStages[2]=st2;
 /* chapter 3: roof vents and water butt */
 var st3=stageNode(g,"r63house_ch3");
 [-1.4,1.4].forEach(function(z){
  var vent=bx(st3,1.15,3.78,z,1.5,.07,1.1,glass);
  vent.rotation.z=-.62;
  bx(st3,1.15,3.6,z,1.5,.08,.12,steel);
 });
 cy(st3,3.85,.75,1.6,1.15,1.5,darkWood,12);
 cy(st3,3.85,1.54,1.6,1.0,.08,water,12);
 segment(st3,[3.2,2.6,1.6],[3.85,1.6,1.6],.09,steel);
 bx(st3,-3.8,.4,-1.4,1.1,.8,1.6,stone);
 S.houseStages[3]=st3;
 /* chapter 4: grow lights */
 var st4=stageNode(g,"r63house_ch4");
 S.growMat=mat("r63h_grow","#f2d49a","#000000");
 [-1.7,1.7].forEach(function(x){
  segment(st4,[x,3.85,-1.8],[x,2.95,-1.8],.05,iron);
  segment(st4,[x,3.85,1.8],[x,2.95,1.8],.05,iron);
  bx(st4,x,2.9,0,.55,.12,3.9,iron);
  bx(st4,x,2.82,0,.42,.06,3.7,S.growMat);
 });
 S.houseStages[4]=st4;
 /* chapter 5: banner and potting bench */
 var st5=stageNode(g,"r63house_ch5");
 bx(st5,0,3.05,2.34,4.6,.62,.07,cream);
 bx(st5,-1.7,3.05,2.39,1.2,.62,.04,leaf);
 bx(st5,0,.85,-2.85,4.4,.14,1.0,wood);
 [[-2.0],[2.0]].forEach(function(p){
  bx(st5,p[0],.42,-2.85,.14,.85,.9,darkWood)});
 [-1.5,-.5,.5,1.5].forEach(function(x,i){
  cy(st5,x,1.12,-2.85,.42,.42,red,9,.3);
  cy(st5,x,1.45,-2.85,.44,.3,i%2?leaf:leaf2,8,.18);
 });
 S.houseStages[5]=st5;
 g.position.set(-19,0,2.5);
 g.rotation.y=.5;
 finish(g);
 S.house=g;
 refreshHouse();
}
function refreshHouse(forceFood,forceChapter){
 if(!S.house)return {parts:0,crops:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.houseStages[n])
   S.houseStages[n].setEnabled(chapter>=n);
 });
 var crops=cropsFor(food);
 S.crops.forEach(function(c,i){
  c.setEnabled(i<crops)});
 S.houseChapter=chapter;S.cropsOn=crops;
 S.houseParts=countVisible(S.house);
 return {parts:S.houseParts,crops:crops,
  chapter:chapter};
}
function houseTick(){
 var on=isDark()&&!extrasOff()&&
  S.houseChapter>=4;
 if(S.growMat)
  S.growMat.emissiveColor=on?
   new BABYLON.Color3(.95,.7,.34):
   new BABYLON.Color3(0,0,0);
 if(S.screenMat){
  var glow=S.screen&&isDark()&&!extrasOff();
  var flick=glow?(reducedMotion()?.8:
   .72+Math.sin(Date.now()/900)*.1+
   Math.sin(Date.now()/137)*.05):0;
  S.screenMat.emissiveColor=new BABYLON.Color3(
   .82*flick,.85*flick,.8*flick);
 }
 if(S.marqueeMat)
  S.marqueeMat.emissiveColor=
   (S.screen&&isDark()&&!extrasOff())?
   new BABYLON.Color3(.9,.55,.22):
   new BABYLON.Color3(0,0,0);
}

/* ===== drive-in cinema: south-west horizon ===== */
function buildDrive(){
 if(S.drive||!window.scene)return;
 var g=new BABYLON.TransformNode("r63drive",scene);
 var stone=mat("r63d_stone","#6b6e66"),
  pale=mat("r63d_pale","#cfd2c6"),
  wood=mat("r63d_wood","#7a5c3a"),
  darkWood=mat("r63d_dwood","#54402a"),
  steel=mat("r63d_steel","#454e4a"),
  dark=mat("r63d_dark","#23282a"),
  rust=mat("r63d_rust","#7a4a34"),
  red=mat("r63d_red","#94452e"),
  olive=mat("r63d_olive","#5c6348"),
  cream=mat("r63d_cream","#ddd6c2"),
  rock=mat("r63d_rock","#5d6058");
 [[0,0,64,2.6],[18,10,30,1.8],[-18,9,32,2.0],
  [12,-14,26,1.6],[-13,-15,28,1.8]].forEach(
  function(r,i){
   var m=bx(g,r[0],r[3]/2-.5,r[1],r[2],r[3],
    r[2]*.75,rock,i*.35);
   m.rotation.z=(i%3-1)*.04;
  });
 bx(g,0,.12,6,52,.24,34,mat("r63d_gravel","#6e6a5e"));
 /* screen on braced posts */
 [-11,-5.5,0,5.5,11].forEach(function(x){
  bx(g,x,6.5,-12,.55,13,.55,darkWood);
  segment(g,[x,1,-17],[x,11,-12.3],.22,steel);
 });
 bx(g,0,13.6,-12,27,.6,.6,darkWood);
 bx(g,0,6.2,-12,27,.5,.5,darkWood);
 S.screenMat=mat("r63d_screen","#e8e4d4","#000000");
 bx(g,0,10.2,-11.6,25.5,7.6,.3,S.screenMat);
 bx(g,0,14.35,-11.6,26.2,.7,.45,red);
 /* marquee bulbs as small blocks under the screen */
 S.marqueeMat=mat("r63d_marquee","#f2d49a","#000000");
 for(var mb=0;mb<13;mb++)
  bx(g,-12+mb*2,5.55,-11.5,.34,.34,.2,S.marqueeMat);
 bx(g,-8,4.4,-11.5,7,1.1,.25,cream);
 bx(g,6,4.4,-11.5,9,1.1,.25,olive);
 /* speaker posts in rows */
 for(var row=0;row<3;row++)
  for(var col=0;col<4;col++){
   var sx=-16.5+col*11,sz=-2+row*9;
   bx(g,sx,.85,sz,.16,1.7,.16,steel);
   var head=bx(g,sx,1.85,sz,.55,.7,.3,
    (row+col)%2?rust:steel);
   head.rotation.x=-.25;
  }
 /* parked cars facing the screen */
 [[-13,3,red],[2,7,olive],[14,2,pale],
  [-4,14,steel]].forEach(function(c,i){
   var car=stageNode(g,"r63car");
   car.position.set(c[0],0,c[1]);
   car.rotation.y=(i%3-1)*.08;
   bx(car,0,.95,0,2.1,1.0,5.2,c[2]);
   bx(car,0,1.75,.2,1.9,.85,2.6,dark);
   bx(car,0,1.78,.2,1.94,.6,2.2,
    mat("r63d_glass"+i,"#8fa8ac",null,.5));
   bx(car,0,.55,-2.68,2.0,.4,.18,cream);
   [[-.95,-1.7],[.95,-1.7],[-.95,1.7],
    [.95,1.7]].forEach(function(p){
     var wheel=cy(car,p[0],.55,p[1],1.1,.3,
      dark,12);
     wheel.rotation.z=Math.PI/2;
    });
  });
 /* projector booth and ticket hut */
 bx(g,0,1.9,20,5.5,3.8,4.2,stone);
 bx(g,0,4.05,20,6.1,.5,4.8,darkWood);
 bx(g,0,2.7,17.85,1.4,1.0,.18,dark);
 bx(g,-1.6,1.2,17.85,1.0,2.4,.16,wood);
 bx(g,19,1.6,17,3.2,3.2,3.0,pale);
 bx(g,19,3.45,17,3.8,.45,3.6,red);
 bx(g,19,2.0,15.45,1.8,1.1,.16,dark);
 /* sign pole, fence, crates */
 cy(g,-21,5.5,14,.5,11,steel,10);
 bx(g,-21,10.6,14,5.6,2.0,.3,red);
 bx(g,-21,10.6,13.82,4.6,1.2,.12,cream);
 for(var fp=0;fp<11;fp++)
  bx(g,-25+fp*5,.8,24,.18,1.6,.18,wood);
 segment(g,[-25,1.35,24],[25,1.35,24],.08,wood);
 [[8,18],[-9,19],[22,8]].forEach(function(p,i){
  bx(g,p[0],.7,p[1],1.4,1.4,1.4,i%2?wood:rust,i*.5);
 });
 g.position.set(-98,0,126);
 g.rotation.y=2.48;
 finish(g);
 S.drive=g;
 S.driveParts=g.getChildMeshes().length;
}

/* ===== save-code parts: numbered, checksummed ===== */
function chunkCode(code,size){
 code=String(code||"");
 size=size||900;
 var n=Math.max(1,Math.ceil(code.length/size));
 var parts=[];
 for(var i=0;i<n;i++){
  var slice=code.slice(i*size,(i+1)*size);
  parts.push("DF63 PART "+(i+1)+"/"+n+" #"+
   checksum(slice)+"\n"+slice);
 }
 return parts;
}
function joinChunks(text){
 var re=/DF63 PART (\d+)\/(\d+) #([0-9a-z]+)\s+([A-Za-z0-9~+/=_-]+)/g;
 var m,found={},total=0;
 while((m=re.exec(String(text||"")))!==null){
  var idx=Number(m[1]);total=Number(m[2]);
  if(checksum(m[4])!==m[3])
   return {ok:false,reason:"part "+idx+
    " checksum mismatch"};
  found[idx]=m[4];
 }
 if(!total)return {ok:false,
  reason:"no DF63 parts found"};
 var out="";
 for(var i=1;i<=total;i++){
  if(!found[i])return {ok:false,
   reason:"missing part "+i+" of "+total};
  out+=found[i];
 }
 return {ok:true,code:out,parts:total};
}
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;
   ta.style.cssText="position:fixed;opacity:0";
   document.body.appendChild(ta);
   ta.select();
   var ok=document.execCommand("copy");
   ta.remove();
   return !!ok;
  }catch(e){return false}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(text)
   .then(function(){return true})
   .catch(function(){return fallback()});
 }
 return Promise.resolve(fallback());
}
function copyNextChunk(){
 if(!window.DF||!DF.exportSave){
  toast("<b>Save parts:</b> save chain not ready.",
   4200);
  return Promise.resolve(false);
 }
 var code=DF.exportSave();
 var hash=checksum(code)+":"+code.length;
 if(hash!==S.chunkCodeHash){
  S.chunkCodeHash=hash;S.chunkIdx=0;
 }
 var parts=chunkCode(code,900);
 var idx=S.chunkIdx%parts.length;
 return copyText(parts[idx]).then(function(ok){
  if(ok){
   S.chunkIdx=idx+1;
   S.chunksCopied++;storePrefs();
   playSample("ui-click1",.3);
   toast("<b>Save part "+(idx+1)+" of "+
    parts.length+" copied.</b> Paste them in "+
    "order anywhere; each part is checksummed.",
    5200);
   refreshSections();
  }
  return ok;
 });
}

/* ===== laptop render-pixel budget ===== */
function pixelBudget(w,h,dpr){
 w=Math.max(1,Number(w)||1);
 h=Math.max(1,Number(h)||1);
 dpr=clamp(Number(dpr)||1,.5,3);
 var mp=w*h*dpr*dpr/1e6;
 var verdict=mp<=2.2?"laptop-friendly":
  mp<=4.5?"balanced for most laptops":
  mp<=8?"heavy for a laptop GPU":
  "very heavy, balanced preset advised";
 return {w:Math.round(w),h:Math.round(h),
  dpr:Math.round(dpr*100)/100,
  mp:Math.round(mp*10)/10,verdict:verdict};
}
function livePixelBudget(){
 var c=document.getElementById("game");
 var w=c?c.clientWidth:window.innerWidth;
 var h=c?c.clientHeight:window.innerHeight;
 return pixelBudget(w,h,window.devicePixelRatio||1);
}
function pixelText(){
 var b=livePixelBudget();
 return b.w+"x"+b.h+" at "+b.dpr+"x = "+b.mp+
  "M render pixels, "+b.verdict;
}
function copyReport(){
 return copyText("Dead Frequency laptop report\n"+
  "Render pixels: "+pixelText()+"\nQuality "+
  (window.G?G.quality:"?")+
  "\nWhispers shown "+S.whispersShown+
  ", save parts copied "+S.chunksCopied)
  .then(function(ok){
   if(ok){
    toast("<b>Laptop report copied.</b>",3800);
    playSample("ui-click1",.3);
   }
   return ok;
  });
}
function yardSoundTick(){
 if(!S.yard||!window.G||!G.playing||!window.PL)
  return;
 if(G.phase!=="day")return;
 if(Date.now()-S.lastYardSoundAt<90000)return;
 if(Math.random()>.02)return;
 if(Math.hypot(PL.x+19,PL.z-2.5)>=14)return;
 S.lastYardSoundAt=Date.now();
 playSample("step-leaves01",.12);
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 return "<div id='"+idPrefix+"63' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>REMEDY WHISPER · GLASSHOUSE · "+
  "DRIVE-IN · ROUND 63</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Remedy whisper "+(S.whisper?"ON":"OFF")+" · "+
  S.whispersShown+" shown, one urgent line with its key<br>"+
  "Glasshouse chapter "+
  Math.max(1,S.houseChapter)+"/7 · "+
  Math.max(0,S.cropsOn)+"/12 crop rows standing<br>"+
  "Drive-in south-west horizon · "+S.driveParts+
  " parts, screen glow "+(S.screen?"on":"off")+"<br>"+
  "Save parts: "+S.chunksCopied+
  " copied (numbered, checksummed chunks)<br>"+
  "Laptop render pixels: "+esc(pixelText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r63='whisper'>Whisper "+
  (S.whisper?"off":"on")+"</button>"+
  "<button data-r63='yard'>Yard sounds "+
  (S.yard?"off":"on")+"</button>"+
  "<button data-r63='screen'>Screen glow "+
  (S.screen?"off":"on")+"</button>"+
  "<button data-r63='chunk'>Copy next save part</button>"+
  "<button data-r63='copyreport'>Copy laptop report</button>"+
  "<button data-r63='balanced'>Laptop balanced preset</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r63]").forEach(
  function(b){
   var act=b.getAttribute("data-r63");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="chunk"){copyNextChunk();return}
    if(act==="copyreport"){copyReport();return}
    if(act==="balanced"){
     if(window.DF53&&DF53.laptopBalanced)
      DF53.laptopBalanced();
     return;
    }
    S[act]=!S[act];storePrefs();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"63"))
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
   var old=c.querySelector("#"+pair[1]+"63");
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

/* ===== R63 save trailer ===== */
function trailerData(){
 return {v:1,whisper:S.whisper,yard:S.yard,
  screen:S.screen,whispersShown:S.whispersShown,
  chunksCopied:S.chunksCopied};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["whisper","yard","screen"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 ["whispersShown","chunksCopied"].forEach(
  function(k){
   if(typeof data[k]==="number"&&isFinite(data[k]))
    S[k]=clamp(Math.round(data[k]),0,1e6)});
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF62&&DF62.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R63~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  /* accept pasted DF63 parts as well as a plain code */
  if(raw.indexOf("DF63 PART")>=0){
   var joined=joinChunks(raw);
   if(!joined.ok){
    toast("<b>Save parts incomplete.</b><br>"+
     esc(joined.reason)+". Nothing was loaded.",
     5600);
    return false;
   }
   raw=joined.code;
  }
  var parts=raw.split("~R63~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 63 trailer was corrupt and was skipped.",
     5600);
   }
  }
  S.lastWhisperKey="";
  refreshHouse();refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{houseTick()}catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF62&&
      DF62.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildHouse();buildDrive();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.house)buildHouse();
   if(!S.drive)buildDrive();
   watchPanels();whisperTick();
   refreshHouse();
   if(S.tick%4===0)yardSoundTick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest63/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("remedy-whisper",function(){
  var fine=conditionFor({hp:100,hunger:88,
   thirst:84});
  var hungry=conditionFor({hp:100,hunger:20,
   thirst:84,food:3});
  var bleed=conditionFor({hp:60,hunger:10,
   thirst:10,bleeding:1,meds:2,food:3,water:3});
  var dry=conditionFor({hp:100,hunger:90,
   thirst:30,water:0});
  return fine===null&&hungry.sev===2&&
   /press 7/.test(hungry.remedy)&&
   bleed.key==="bleeding"&&bleed.sev===3&&
   /press 9/.test(bleed.remedy)&&
   dry.sev===1?
   "quiet when fine, hungry says press 7, "+
   "bleeding outranks hunger and says press 9":false;
 });
 step("glasshouse-growth",function(){
  buildHouse();
  var f1=refreshHouse(0,1);
  var f4=refreshHouse(12,4);
  var f6=refreshHouse(40,6);
  refreshHouse();
  return f1.crops===0&&f4.crops===6&&
   f6.crops===12&&f6.parts>f4.parts&&
   f4.parts>f1.parts?
   "crops 0, 6, 12 with food; parts grow "+
   f1.parts+" to "+f4.parts+" to "+f6.parts:false;
 });
 step("drive-in",function(){
  buildDrive();
  return S.drive&&S.driveParts>=60&&S.screenMat?
   S.driveParts+" parts south-west horizon, "+
   "screen, speaker rows, cars, booth":false;
 });
 step("save-parts",function(){
  var code="abc~R62~xyz~R63~"+
   "pdq".repeat(700);
  var parts=chunkCode(code,900);
  var joined=joinChunks(parts.join("\n\n"));
  var tampered=joinChunks(
   parts.join("\n").replace("pdq","zzz"));
  var missing=joinChunks(parts.slice(1).join("\n"));
  return parts.length>=3&&joined.ok&&
   joined.code===code&&!tampered.ok&&
   !missing.ok?
   parts.length+" parts rejoin exactly; "+
   "tamper and missing part both refused":false;
 });
 step("pixel-budget",function(){
  var small=pixelBudget(1280,720,1);
  var retina=pixelBudget(1512,982,2);
  var huge=pixelBudget(2560,1440,2);
  return small.mp<1&&/friendly/.test(small.verdict)&&
   retina.mp>5&&/heavy/.test(retina.verdict)&&
   huge.mp>14?
   "720p "+small.mp+"M friendly, retina laptop "+
   retina.mp+"M heavy; live: "+pixelText():false;
 });
 step("export-chain-r63",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var markers=["~R40~","~R42~","~R45~","~R48~",
   "~R50~","~R51~","~R52~","~R53~","~R54~",
   "~R55~","~R56~","~R57~","~R58~","~R59~",
   "~R60~","~R61~","~R62~","~R63~"];
  var viaParts=joinChunks(
   chunkCode(code,900).join("\n"));
  return markers.every(function(m){
   return code.indexOf(m)>=0})&&
   viaParts.ok&&viaParts.code===code&&
   DF.importSave(code)!==false?
   "R40 to R63 chain, "+code.length+
   " chars, parts rejoin and import ok":false;
 });
 var el=document.createElement("pre");el.id="r63proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 63 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 63\n"+
  JSON.stringify(DF63.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF63={conditionFor:conditionFor,
 liveCondition:liveCondition,
 refreshHouse:refreshHouse,cropsFor:cropsFor,
 chunkCode:chunkCode,joinChunks:joinChunks,
 copyNextChunk:copyNextChunk,
 pixelBudget:pixelBudget,pixelText:pixelText,
 state:function(){
  return {ready:S.ready,
   whisper:S.whisper,whispersShown:S.whispersShown,
   house:!!S.house,houseParts:S.houseParts,
   houseChapter:S.houseChapter,cropsOn:S.cropsOn,
   drive:!!S.drive,driveParts:S.driveParts,
   screen:S.screen,
   chunksCopied:S.chunksCopied,
   pixels:pixelText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 64: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - HUD/start: the bearing strip. For the first seconds of
     a session one slim line names where home, the
     glasshouse, the kiln yard and the drive-in sit from
     where you stand (compass point + metres), then fades
     away for good. Orientation without a permanent HUD.
   - Upgrades visible: a charcoal kiln yard south-east of
     the base grows a second kiln, drying racks, bellows
     and banner by chapter; the log pile tracks your wood
     stock and the charcoal sacks track your scrap. Smoke
     drifts from the chimney by day.
   - World: a terraced stone quarry on the east horizon,
     benches, crane, conveyor and carts; its yard lamp
     glows after dusk.
   - Save: save fingerprint. Any save code reduces to a
     short tag plus an 8x8 grid, so two copies can be
     compared at a glance before importing either.
   - Laptop: thermal soak watch. Samples frame rate over
     the session and flags a sustained decline (the classic
     laptop heat-throttle shape), offering the balanced
     preset. Nothing changes itself.
   - Atmosphere: recorded timber creaks near the kiln only.
     No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 bearings:true,yard:true,lamp:true,
 bearingsShown:0,fingerprintsCopied:0,
 wasPlaying:false,bearingUntil:0,
 kiln:null,kilnParts:0,kilnStages:{},
 kilnChapter:-1,logs:[],logsOn:-1,
 sacks:[],sacksOn:-1,smoke:[],lanternMat:null,
 quarry:null,quarryParts:0,lampMat:null,
 fpsSamples:[],fpsFrames:0,fpsWindowAt:0,
 lastYardSoundAt:0,
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r64")||"null");
 if(p){
  ["bearings","yard","lamp"].forEach(
   function(k){if(p[k]===false)S[k]=false});
  ["bearingsShown","fingerprintsCopied"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r64",
  JSON.stringify({bearings:S.bearings,yard:S.yard,
   lamp:S.lamp,bearingsShown:S.bearingsShown,
   fingerprintsCopied:S.fingerprintsCopied}))}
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
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function resNow(k){
 var r=window.G&&G.res?G.res:window.RS;
 return r?Math.max(0,Number(r[k])||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}

/* ===== bearing strip: orientation, then gone ===== */
var LANDMARKS=[
 {name:"Radio core",x:4,z:-3},
 {name:"Glasshouse",x:-19,z:2.5},
 {name:"Kiln yard",x:19,z:17},
 {name:"Drive-in",x:-98,z:126}];
function bearingFor(dx,dz){
 var deg=Math.atan2(dx,-dz)*180/Math.PI;
 deg=((deg%360)+360)%360;
 var pts=["N","NE","E","SE","S","SW","W","NW"];
 return {deg:Math.round(deg),
  point:pts[Math.round(deg/45)%8]};
}
function bearingsFrom(px,pz){
 return LANDMARKS.map(function(l){
  var dx=l.x-px,dz=l.z-pz;
  var b=bearingFor(dx,dz);
  return {name:l.name,point:b.point,deg:b.deg,
   dist:Math.round(Math.hypot(dx,dz))};
 });
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r64bear{position:fixed;left:50%;"+
 "bottom:calc(142px + max(env(safe-area-inset-bottom,0px),"+
 "var(--bottom-padding,0px)));"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .6s;white-space:nowrap;"+
 "background:rgba(16,30,35,.82);"+
 "border:1px solid rgba(184,201,191,.3);"+
 "padding:6px 14px;color:#cfd8c8;"+
 "font:600 12.5px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r64bear b{color:#ffc572}"+
 "@media (max-width:760px){#r64bear{"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function bearingEl(){
 var el=document.getElementById("r64bear");
 if(!el){
  el=document.createElement("div");
  el.id="r64bear";
  el.setAttribute("aria-hidden","true");
  document.body.appendChild(el);
 }
 return el;
}
function showBearings(seconds){
 S.bearingUntil=Date.now()+(seconds||22)*1000;
 S.bearingsShown++;storePrefs();
}
function bearingTick(){
 var el=bearingEl();
 var playing=!!(window.G&&G.playing);
 if(playing&&!S.wasPlaying&&S.bearings)
  showBearings(window.G&&G.day===1?30:18);
 S.wasPlaying=playing;
 var on=S.bearings&&playing&&window.PL&&
  !G.sheetOpen&&!G.modalOpen&&
  Date.now()<S.bearingUntil;
 if(!on){el.style.opacity="0";return}
 var rows=bearingsFrom(PL.x,PL.z);
 el.innerHTML=rows.map(function(r){
  return esc(r.name)+" <b>"+r.point+" "+
   r.dist+"m</b>";
 }).join(" &middot; ");
 el.style.opacity=".92";
}

/* ===== mesh helpers ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r64bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r64cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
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
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== kiln yard: grows by chapter, stock visible ===== */
function logsFor(wood){
 return clamp(Math.floor(wood/3),0,12);
}
function sacksFor(scrap){
 return clamp(Math.floor(scrap/4),0,10);
}
function buildKiln(){
 if(S.kiln||!window.scene)return;
 var g=new BABYLON.TransformNode("r64kiln",scene);
 var wood=mat("r64k_wood","#7a5c3a"),
  darkWood=mat("r64k_dwood","#54402a"),
  steel=mat("r64k_steel","#454e4a"),
  iron=mat("r64k_iron","#2e3436"),
  brick=mat("r64k_brick","#8a5540"),
  brick2=mat("r64k_brick2","#6e4434"),
  stone=mat("r64k_stone","#6b6e66"),
  cream=mat("r64k_cream","#ddd6c2"),
  red=mat("r64k_red","#94452e"),
  sackM=mat("r64k_sack","#8a7a5c"),
  charcoal=mat("r64k_char","#26282a"),
  water=mat("r64k_water","#5d7d84");
 bx(g,0,.07,0,9.2,.14,7.4,
  mat("r64k_gravel","#6e6a5e"));
 /* chapter 1: main kiln, chimney, log pile, sacks */
 cy(g,-2.2,.35,0,3.6,.7,stone,14);
 cy(g,-2.2,1.55,0,3.2,1.8,brick,14,2.0);
 cy(g,-2.2,2.75,0,2.0,.7,brick2,14,1.2);
 cy(g,-2.2,3.55,0,.85,1.1,iron,10);
 bx(g,-2.2,.85,1.62,1.0,1.5,.18,iron);
 bx(g,-2.2,.5,1.75,.8,.55,.1,charcoal);
 segment(g,[-3.9,.1,1.2],[-2.9,1.7,1.0],.09,wood);
 cy(g,1.4,.55,-2.2,1.15,1.1,steel,12);
 cy(g,1.4,1.14,-2.2,1.0,.08,water,12);
 /* log pile: twelve logs in a pyramid, tracks wood */
 S.logs=[];
 var logRows=[[0,.28,-1.05],[0,.28,-.35],[0,.28,.35],
  [0,.28,1.05],[0,.78,-.7],[0,.78,0],[0,.78,.7],
  [0,1.26,-.35],[0,1.26,.35],[0,1.72,0],
  [1.15,.28,-.35],[1.15,.28,.35]];
 logRows.forEach(function(p,i){
  var log=cy(g,2.9+p[0],p[1],1.4+p[2],.52,2.3,
   i%2?wood:darkWood,9);
  log.rotation.z=Math.PI/2;
  S.logs.push(log);
 });
 bx(g,2.9,.12,2.75,2.8,.24,.3,darkWood);
 bx(g,2.9,.12,.05,2.8,.24,.3,darkWood);
 /* charcoal sacks: ten, tracks scrap */
 S.sacks=[];
 for(var si=0;si<10;si++){
  var sx=-.4+(si%5)*.95,sz=-2.9+Math.floor(si/5)*.95;
  var sack=stageNode(g,"r64sack");
  sack.position.set(sx,0,sz);
  cy(sack,0,.42,0,.78,.84,sackM,9,.55);
  cy(sack,0,.9,0,.5,.14,charcoal,9);
  S.sacks.push(sack);
 }
 bx(g,-3.9,.5,-2.6,1.1,1.0,1.1,wood,.4);
 segment(g,[.2,.1,2.6],[1.1,1.5,2.4],.07,wood);
 bx(g,1.14,1.58,2.38,.32,.22,.06,iron);
 /* chapter 2: second kiln and lean-to */
 var st2=stageNode(g,"r64kiln_ch2");
 cy(st2,-2.4,.3,-2.9,2.7,.6,stone,12);
 cy(st2,-2.4,1.25,-2.9,2.4,1.4,brick2,12,1.5);
 cy(st2,-2.4,2.2,-2.9,1.5,.55,brick,12,.9);
 cy(st2,-2.4,2.85,-2.9,.65,.85,iron,10);
 bx(st2,-2.4,.7,-1.68,.8,1.15,.16,iron);
 [[3.9,-3.1],[3.9,-1.1]].forEach(function(p){
  bx(st2,p[0],1.25,p[1],.16,2.5,.16,darkWood)});
 var lean=bx(st2,3.35,2.62,-2.1,2.2,.1,2.6,steel);
 lean.rotation.z=.22;
 bx(st2,3.7,.45,-2.1,1.2,.9,1.8,wood);
 S.kilnStages[2]=st2;
 /* chapter 3: drying racks */
 var st3=stageNode(g,"r64kiln_ch3");
 [-1.2,1.2].forEach(function(z){
  bx(st3,.6,1.0,2.95+z*.0,.14,2.0,.14,darkWood);
 });
 bx(st3,-1.4,1.0,3.0,.14,2.0,.14,darkWood);
 bx(st3,1.4,1.0,3.0,.14,2.0,.14,darkWood);
 bx(st3,0,1.95,3.0,3.0,.12,.12,darkWood);
 bx(st3,0,1.15,3.0,3.0,.1,.1,darkWood);
 for(var ri=0;ri<6;ri++){
  var strip=bx(st3,-1.25+ri*.5,1.5,3.02,.34,.85,.05,
   ri%2?cream:red);
  strip.rotation.z=(ri%3-1)*.06;
 }
 bx(st3,3.9,.35,2.6,1.3,.7,1.3,stone);
 S.kilnStages[3]=st3;
 /* chapter 4: bellows and quench trough */
 var st4=stageNode(g,"r64kiln_ch4");
 bx(st4,-.2,.55,1.9,1.5,.5,1.0,darkWood);
 var bel=bx(st4,-.2,1.05,1.9,1.35,.28,.85,red);
 bel.rotation.z=.14;
 segment(st4,[-.95,.8,1.9],[-1.75,.62,1.55],.11,iron);
 bx(st4,1.6,.4,2.5,1.9,.8,.9,steel);
 bx(st4,1.6,.84,2.5,1.7,.07,.7,water);
 cy(st4,2.75,.5,1.7,.7,1.0,wood,10);
 S.kilnStages[4]=st4;
 /* chapter 5: banner and lanterns */
 var st5=stageNode(g,"r64kiln_ch5");
 bx(st5,-4.1,2.1,2.6,.16,4.2,.16,darkWood);
 bx(st5,4.1,2.1,2.6,.16,4.2,.16,darkWood);
 bx(st5,0,3.85,2.6,5.6,.72,.07,cream);
 bx(st5,-1.9,3.85,2.65,1.5,.72,.04,charcoal);
 bx(st5,1.9,3.85,2.65,1.5,.72,.04,red);
 S.lanternMat=mat("r64k_lantern","#f2d49a","#000000");
 [-3.4,-1.2,1.2,3.4].forEach(function(x){
  segment(st5,[x,4.15,2.6],[x,3.55,2.6],.04,iron);
  bx(st5,x,3.35,2.6,.3,.42,.3,S.lanternMat);
 });
 S.kilnStages[5]=st5;
 /* chimney smoke: six drifting blocks, day only */
 S.smoke=[];
 var smokeMat=mat("r64k_smoke","#b9bcb2",null,.34);
 for(var mi=0;mi<6;mi++){
  var puff=bx(g,-2.2,4.3+mi*.55,0,
   .5+mi*.16,.42,.5+mi*.16,smokeMat,mi*.5);
  puff.userData={phase:mi/6};
  S.smoke.push(puff);
 }
 g.position.set(19,0,17);
 g.rotation.y=-.6;
 finish(g);
 S.kiln=g;
 refreshKiln();
}
function refreshKiln(forceWood,forceScrap,forceChapter){
 if(!S.kiln)return {parts:0,logs:0,sacks:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var wood=forceWood!=null?forceWood:resNow("wood");
 var scrap=forceScrap!=null?forceScrap:resNow("scrap");
 [2,3,4,5].forEach(function(n){
  if(S.kilnStages[n])
   S.kilnStages[n].setEnabled(chapter>=n);
 });
 var logs=logsFor(wood),sacks=sacksFor(scrap);
 S.logs.forEach(function(l,i){
  l.setEnabled(i<logs)});
 S.sacks.forEach(function(s,i){
  s.setEnabled(i<sacks)});
 S.kilnChapter=chapter;S.logsOn=logs;S.sacksOn=sacks;
 S.kilnParts=countVisible(S.kiln);
 return {parts:S.kilnParts,logs:logs,sacks:sacks,
  chapter:chapter};
}
function kilnTick(now){
 var smokeOn=!isDark()&&!extrasOff()&&
  !reducedMotion();
 S.smoke.forEach(function(puff,i){
  puff.setEnabled(smokeOn);
  if(!smokeOn)return;
  var t=((now/5200)+puff.userData.phase)%1;
  puff.position.set(-2.2+t*1.7,4.25+t*3.1,
   Math.sin((t+i)*4.2)*.22);
  var sc=.65+t*1.5;
  puff.scaling.set(sc,1,sc);
  puff.rotation.y=t*1.4+i;
 });
 if(S.lanternMat)
  S.lanternMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.kilnChapter>=5)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.lampMat)
  S.lampMat.emissiveColor=
   (S.lamp&&isDark()&&!extrasOff())?
   new BABYLON.Color3(.9,.6,.26):
   new BABYLON.Color3(0,0,0);
}

/* ===== quarry: east horizon ===== */
function buildQuarry(){
 if(S.quarry||!window.scene)return;
 var g=new BABYLON.TransformNode("r64quarry",scene);
 var stone=mat("r64q_stone","#6b6e66"),
  pale=mat("r64q_pale","#9a9c90"),
  darkStone=mat("r64q_dstone","#4c4f4a"),
  wood=mat("r64q_wood","#7a5c3a"),
  darkWood=mat("r64q_dwood","#54402a"),
  steel=mat("r64q_steel","#454e4a"),
  dark=mat("r64q_dark","#23282a"),
  rust=mat("r64q_rust","#7a4a34"),
  red=mat("r64q_red","#94452e"),
  cream=mat("r64q_cream","#ddd6c2"),
  rock=mat("r64q_rock","#5d6058");
 [[0,0,76,3.0],[20,14,36,2.0],[-20,12,38,2.2],
  [14,-16,30,1.8],[-15,-17,32,2.0]].forEach(
  function(r,i){
   var m=bx(g,r[0],r[3]/2-.6,r[1],r[2],r[3],
    r[2]*.72,rock,i*.3);
   m.rotation.z=(i%3-1)*.035;
  });
 bx(g,0,.12,8,58,.24,36,
  mat("r64q_gravel","#6e6a5e"));
 /* terraced benches cut into the hill */
 for(var bench=0;bench<4;bench++){
  var bw=44-bench*8,bh=2.6+bench*2.7;
  bx(g,0,bh/2,-14-bench*3.2,bw,bh,6.4,
   bench%2?pale:stone);
  bx(g,0,bh+.18,-11.2-bench*3.2,bw,.36,.7,
   darkStone);
 }
 /* crane over the benches */
 bx(g,-14,7.5,-6,.7,15,.7,rust);
 bx(g,-14,15.2,-6,20,.6,.6,rust);
 segment(g,[-14,15.4,-6],[-23.5,11,-6],.14,steel);
 segment(g,[-14,15.4,-6],[-4.5,12.4,-6],.14,steel);
 segment(g,[-5,15,-6],[-5,9.2,-6],.07,dark);
 bx(g,-5,8.7,-6,1.6,1.0,1.6,pale);
 bx(g,-15.6,1.6,-6,2.6,3.2,2.6,steel);
 /* conveyor down to the yard */
 segment(g,[12,9.5,-13],[20,2.2,8],.5,steel);
 segment(g,[11.2,9.5,-13],[19.2,2.2,8],.16,dark);
 [0,.25,.5,.75,1].forEach(function(t){
  var cx=12+(20-12)*t,cy2=9.5+(2.2-9.5)*t,
   cz=-13+(8+13)*t;
  bx(g,cx,cy2/2,cz,.28,cy2,.28,darkWood);
 });
 bx(g,21,1.1,10,4.2,2.2,4.2,pale);
 cy(g,21,3.0,10,3.4,1.6,stone,10,1.2);
 /* rail carts and track */
 segment(g,[-22,.28,14],[22,.28,14],.12,steel);
 segment(g,[-22,.28,15.4],[22,.28,15.4],.12,steel);
 for(var tie=0;tie<12;tie++)
  bx(g,-21+tie*3.8,.14,14.7,.5,.16,2.2,darkWood);
 [[-12,red],[0,rust],[12,steel]].forEach(
  function(c){
   var cart=stageNode(g,"r64cart");
   cart.position.set(c[0],0,14.7);
   bx(cart,0,1.15,0,3.4,1.3,1.9,c[1]);
   bx(cart,0,1.95,0,3.0,.5,1.6,pale);
   [[-1.2,-.65],[1.2,-.65],[-1.2,.65],
    [1.2,.65]].forEach(function(p){
     var wheel=cy(cart,p[0],.42,p[1],.84,.22,
      dark,12);
     wheel.rotation.x=Math.PI/2;
    });
  });
 /* office hut, sign, lamp, crates */
 bx(g,17,1.7,-4,4.6,3.4,3.8,cream);
 bx(g,17,3.65,-4,5.2,.5,4.4,red);
 bx(g,17,2.1,-2.05,1.7,1.1,.16,dark);
 bx(g,15.6,1.15,-2.05,.95,2.3,.14,wood);
 cy(g,-24,5,10,.45,10,steel,10);
 bx(g,-24,9.7,10,5.2,1.9,.3,red);
 bx(g,-24,9.7,9.82,4.2,1.1,.12,cream);
 S.lampMat=mat("r64q_lamp","#f2d49a","#000000");
 cy(g,6,3.4,12,.22,6.8,steel,8);
 segment(g,[6,6.7,12],[4.6,6.7,12],.12,steel);
 bx(g,4.4,6.45,12,.55,.4,.55,S.lampMat);
 [[-18,6],[-16.4,7.6],[24,2]].forEach(
  function(p,i){
   bx(g,p[0],.8,p[1],1.6,1.6,1.6,
    i%2?wood:pale,i*.45);
  });
 for(var fp=0;fp<11;fp++)
  bx(g,-25+fp*5,.8,20,.18,1.6,.18,wood);
 segment(g,[-25,1.35,20],[25,1.35,20],.08,wood);
 g.position.set(138,0,34);
 g.rotation.y=-1.62;
 finish(g);
 S.quarry=g;
 S.quarryParts=g.getChildMeshes().length;
}

/* ===== save fingerprint: compare copies at a glance === */
function fingerprint(code){
 code=String(code||"");
 var h1=5381,h2=52711;
 for(var i=0;i<code.length;i++){
  var c=code.charCodeAt(i);
  h1=((h1<<5)+h1+c)>>>0;
  h2=((h2<<5)-h2+c*31)>>>0;
 }
 var seed=(h1^h2)>>>0||1;
 var bits=[];
 for(var b=0;b<64;b++){
  seed^=seed<<13;seed>>>=0;
  seed^=seed>>17;
  seed^=seed<<5;seed>>>=0;
  bits.push(seed&1);
 }
 return {tag:checksum(code)+"-"+code.length,
  bits:bits,
  grid:bits.map(function(v){return v?"#":"."})
   .join("").replace(/(.{8})/g,"$1\n").trim()};
}
function fingerprintText(code){
 var f=fingerprint(code);
 return "Dead Frequency save fingerprint "+f.tag+
  "\n"+f.grid;
}
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;
   ta.style.cssText="position:fixed;opacity:0";
   document.body.appendChild(ta);
   ta.select();
   var ok=document.execCommand("copy");
   ta.remove();
   return !!ok;
  }catch(e){return false}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(text)
   .then(function(){return true})
   .catch(function(){return fallback()});
 }
 return Promise.resolve(fallback());
}
function copyFingerprint(){
 if(!window.DF||!DF.exportSave){
  toast("<b>Fingerprint:</b> save chain not ready.",
   4200);
  return Promise.resolve(false);
 }
 var code=DF.exportSave();
 var f=fingerprint(code);
 return copyText(fingerprintText(code))
  .then(function(ok){
   if(ok){
    S.fingerprintsCopied++;storePrefs();
    playSample("ui-click1",.3);
    toast("<b>Save fingerprint "+esc(f.tag)+
     " copied.</b> Two copies with the same grid "+
     "are the same run.",5600);
    refreshSections();
   }
   return ok;
  });
}

/* ===== laptop thermal soak watch ===== */
function soakVerdict(samples){
 var clean=(samples||[]).filter(function(v){
  return typeof v==="number"&&isFinite(v)&&v>0});
 if(clean.length<12)
  return {ready:false,samples:clean.length,
   text:"warming up ("+clean.length+
    "/12 samples, one every 5s)"};
 var third=Math.max(1,Math.floor(clean.length/3));
 function avg(a){
  return a.reduce(function(s,v){return s+v},0)/a.length}
 var base=avg(clean.slice(0,third));
 var recent=avg(clean.slice(-third));
 var drop=base>0?(base-recent)/base*100:0;
 var verdict=drop>=18?
  "sustained decline, likely heat throttle; "+
  "balanced preset advised":
  drop>=8?"mild decline, keep an eye on it":
  "holding steady";
 return {ready:true,samples:clean.length,
  base:Math.round(base),recent:Math.round(recent),
  drop:Math.round(drop),text:verdict};
}
function soakText(){
 var v=soakVerdict(S.fpsSamples);
 if(!v.ready)return v.text;
 return v.base+" fps early, "+v.recent+
  " fps recent ("+(v.drop>=0?"-":"+")+
  Math.abs(v.drop)+"%): "+v.text;
}
function fpsSampleTick(now){
 if(!S.fpsWindowAt){S.fpsWindowAt=now;return}
 if(now-S.fpsWindowAt<5000)return;
 var fps=S.fpsFrames*1000/(now-S.fpsWindowAt);
 S.fpsFrames=0;S.fpsWindowAt=now;
 if(window.G&&G.playing&&fps>2&&fps<400){
  S.fpsSamples.push(Math.round(fps*10)/10);
  if(S.fpsSamples.length>240)
   S.fpsSamples.shift();
 }
}
function copyReport(){
 return copyText("Dead Frequency laptop report\n"+
  "Thermal soak: "+soakText()+"\nQuality "+
  (window.G?G.quality:"?")+
  "\nBearings shown "+S.bearingsShown+
  ", fingerprints copied "+S.fingerprintsCopied)
  .then(function(ok){
   if(ok){
    toast("<b>Laptop report copied.</b>",3800);
    playSample("ui-click1",.3);
   }
   return ok;
  });
}
function yardSoundTick(){
 if(!S.yard||!window.G||!G.playing||!window.PL)
  return;
 if(G.phase!=="day")return;
 if(Date.now()-S.lastYardSoundAt<90000)return;
 if(Math.random()>.02)return;
 if(Math.hypot(PL.x-19,PL.z-17)>=14)return;
 S.lastYardSoundAt=Date.now();
 playSample("creak",.14);
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var fp="";
 try{
  if(window.DF&&DF.exportSave)
   fp=fingerprint(DF.exportSave()).tag;
 }catch(e){}
 return "<div id='"+idPrefix+"64' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>BEARINGS · KILN YARD · "+
  "QUARRY · ROUND 64</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Bearing strip "+(S.bearings?"ON":"OFF")+" · "+
  S.bearingsShown+" shown, fades after seconds<br>"+
  "Kiln yard chapter "+
  Math.max(1,S.kilnChapter)+"/7 · "+
  Math.max(0,S.logsOn)+"/12 logs (wood), "+
  Math.max(0,S.sacksOn)+"/10 sacks (scrap)<br>"+
  "Quarry east horizon · "+S.quarryParts+
  " parts, yard lamp "+(S.lamp?"on":"off")+"<br>"+
  "Save fingerprint: "+esc(fp||"not ready")+
  " ("+S.fingerprintsCopied+" copied)<br>"+
  "Laptop thermal soak: "+esc(soakText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r64='bearings'>Bearings "+
  (S.bearings?"off":"on")+"</button>"+
  "<button data-r64='showbear'>Show bearings now</button>"+
  "<button data-r64='yard'>Yard sounds "+
  (S.yard?"off":"on")+"</button>"+
  "<button data-r64='lamp'>Quarry lamp "+
  (S.lamp?"off":"on")+"</button>"+
  "<button data-r64='fingerprint'>Copy save fingerprint</button>"+
  "<button data-r64='copyreport'>Copy laptop report</button>"+
  "<button data-r64='balanced'>Laptop balanced preset</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r64]").forEach(
  function(b){
   var act=b.getAttribute("data-r64");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="fingerprint"){copyFingerprint();return}
    if(act==="copyreport"){copyReport();return}
    if(act==="showbear"){showBearings(22);return}
    if(act==="balanced"){
     if(window.DF53&&DF53.laptopBalanced)
      DF53.laptopBalanced();
     return;
    }
    S[act]=!S[act];storePrefs();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"64"))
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
   var old=c.querySelector("#"+pair[1]+"64");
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

/* ===== R64 save trailer ===== */
function trailerData(){
 return {v:1,bearings:S.bearings,yard:S.yard,
  lamp:S.lamp,bearingsShown:S.bearingsShown,
  fingerprintsCopied:S.fingerprintsCopied};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["bearings","yard","lamp"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 ["bearingsShown","fingerprintsCopied"].forEach(
  function(k){
   if(typeof data[k]==="number"&&isFinite(data[k]))
    S[k]=clamp(Math.round(data[k]),0,1e6)});
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF63&&DF63.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R64~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R64~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 64 trailer was corrupt and was skipped.",
     5600);
   }
  }
  S.wasPlaying=false;
  refreshKiln();refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;S.fpsFrames++;
 fpsSampleTick(now||performance.now());
 if(extrasOff()&&(S.frame%3))return;
 try{kilnTick(now||performance.now())}
 catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF63&&
      DF63.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildKiln();buildQuarry();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.kiln)buildKiln();
   if(!S.quarry)buildQuarry();
   watchPanels();bearingTick();
   refreshKiln();
   if(S.tick%4===0)yardSoundTick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest64/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("bearing-strip",function(){
  var n=bearingFor(0,-10),e=bearingFor(10,0),
   s=bearingFor(0,10),w=bearingFor(-10,0),
   ne=bearingFor(7,-7);
  var rows=bearingsFrom(0,12);
  return n.point==="N"&&e.point==="E"&&
   s.point==="S"&&w.point==="W"&&
   ne.point==="NE"&&rows.length===4&&
   rows[0].name==="Radio core"&&rows[0].dist>14?
   "N/E/S/W/NE correct; from spawn the core is "+
   rows[0].point+" "+rows[0].dist+"m, kiln "+
   rows[2].point+" "+rows[2].dist+"m":false;
 });
 step("kiln-growth",function(){
  buildKiln();
  var f1=refreshKiln(0,0,1);
  var f4=refreshKiln(18,20,4);
  var f6=refreshKiln(60,60,6);
  refreshKiln();
  return f1.logs===0&&f1.sacks===0&&
   f4.logs===6&&f4.sacks===5&&
   f6.logs===12&&f6.sacks===10&&
   f6.parts>f4.parts&&f4.parts>f1.parts?
   "logs 0, 6, 12 with wood; sacks 0, 5, 10 "+
   "with scrap; parts grow "+f1.parts+" to "+
   f4.parts+" to "+f6.parts:false;
 });
 step("quarry",function(){
  buildQuarry();
  return S.quarry&&S.quarryParts>=60&&S.lampMat?
   S.quarryParts+" parts east horizon, benches, "+
   "crane, conveyor, carts, lamp":false;
 });
 step("save-fingerprint",function(){
  var a=fingerprint("abc~R63~xyz");
  var b=fingerprint("abc~R63~xyz");
  var c=fingerprint("abc~R63~xyZ");
  return a.tag===b.tag&&a.grid===b.grid&&
   a.bits.length===64&&c.tag!==a.tag&&
   c.grid!==a.grid?
   "same code, same grid ("+a.tag+"); one "+
   "changed character changes the grid":false;
 });
 step("thermal-soak",function(){
  var warm=soakVerdict([60,60,60]);
  var steady=soakVerdict(
   [60,61,59,60,60,61,59,60,60,61,59,60]);
  var throttled=soakVerdict(
   [60,60,61,59,55,52,50,47,44,43,42,42]);
  return !warm.ready&&steady.ready&&
   steady.drop<8&&throttled.drop>=18&&
   /heat throttle/.test(throttled.text)?
   "steady reads steady; 60 to 42 fps reads "+
   "as heat throttle; live: "+soakText():false;
 });
 step("export-chain-r64",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var markers=["~R40~","~R42~","~R45~","~R48~",
   "~R50~","~R51~","~R52~","~R53~","~R54~",
   "~R55~","~R56~","~R57~","~R58~","~R59~",
   "~R60~","~R61~","~R62~","~R63~","~R64~"];
  return markers.every(function(m){
   return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R64 chain, "+code.length+
   " chars, fingerprint "+
   fingerprint(code).tag+", import ok":false;
 });
 var el=document.createElement("pre");el.id="r64proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 64 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 64\n"+
  JSON.stringify(DF64.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF64={bearingFor:bearingFor,
 bearingsFrom:bearingsFrom,showBearings:showBearings,
 refreshKiln:refreshKiln,logsFor:logsFor,
 sacksFor:sacksFor,fingerprint:fingerprint,
 soakVerdict:soakVerdict,soakText:soakText,
 copyFingerprint:copyFingerprint,
 state:function(){
  return {ready:S.ready,
   bearings:S.bearings,
   bearingsShown:S.bearingsShown,
   kiln:!!S.kiln,kilnParts:S.kilnParts,
   kilnChapter:S.kilnChapter,logsOn:S.logsOn,
   sacksOn:S.sacksOn,
   quarry:!!S.quarry,quarryParts:S.quarryParts,
   lamp:S.lamp,
   fingerprintsCopied:S.fingerprintsCopied,
   soak:soakText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 65: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - HUD/start: the keeper's brief. One slim line at the
     start of a session and at each dawn: day, core, stock
     and the single most useful next move for the state you
     are actually in. Then it fades and stays gone.
   - Upgrades visible: a battery exchange east of the base
     grows a second rack, solar canopy, inverter cabinet
     and banner by chapter; battery cells track your elec
     stock and fuel cans track your fuel. Charge lights
     breathe while there is charge to hold.
   - World: a tidal power station on the south-east
     horizon, breakwater, sluices, turbines and gantry;
     foam runs through the gates and its lamp glows
     after dusk.
   - Save: save chain audit. The full trailer chain is
     checked for missing, duplicated or out-of-order
     markers and a valid final checksum before you trust
     a copy enough to import it.
   - Laptop: key-to-callback latency watch. Real
     movement keys are timed to the next animation-frame
     callback and reported
     as median and p95, so sluggish input is measured, not
     guessed at. Nothing changes itself.
   - Vehicle: a range kit on the truck itself, rear fuel
     pips that light with the tank, tow cable, mud flaps
     and a roof beacon, so range reads at a glance.
   - Building: a footing readout while placing, distance
     to the core against the 36m build limit, nearest
     structure and whether the ghost sits square to it.
   - Atmosphere: recorded metal clinks near the exchange
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 brief:true,sounds:true,lamp:true,
 buildGuide:true,vehKitOn:true,
 briefsShown:0,auditsCopied:0,
 wasPlaying:false,briefUntil:0,lastDay:0,
 lastBriefHTML:"",
 battery:null,batteryParts:0,batteryStages:{},
 batteryChapter:-1,cells:[],cellsOn:-1,
 cans:[],cansOn:-1,chargeMats:[],elecOn:0,
 batteryLampMat:null,
 tidal:null,tidalParts:0,tidalLampMat:null,foam:[],
 vehKit:null,vehKitParts:0,vehPips:[],vehPipsOn:-1,
 vehBeaconMat:null,lastGuideHTML:"",
 latency:[],lastSoundAt:0,
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r65")||"null");
 if(p){
  ["brief","sounds","lamp","buildGuide",
   "vehKitOn"].forEach(
   function(k){if(p[k]===false)S[k]=false});
  ["briefsShown","auditsCopied"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r65",
  JSON.stringify({brief:S.brief,sounds:S.sounds,
   lamp:S.lamp,buildGuide:S.buildGuide,
   vehKitOn:S.vehKitOn,briefsShown:S.briefsShown,
   auditsCopied:S.auditsCopied}))}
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
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function resNow(k){
 var r=window.G&&G.res?G.res:window.RS;
 return r?Math.max(0,Number(r[k])||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}

/* ===== keeper's brief: one line, then gone ===== */
function briefFor(s){
 s=s||{};
 var day=clamp(Math.round(Number(s.day)||1),1,999);
 var phase=["day","dusk","night"].indexOf(s.phase)>=0?
  s.phase:"day";
 var coreMax=Math.max(1,Number(s.coreMax)||350);
 var coreHP=clamp(Number(s.coreHP)||0,0,coreMax);
 var corePct=Math.round(coreHP/coreMax*100);
 var wood=Math.max(0,Math.round(Number(s.wood)||0));
 var scrap=Math.max(0,Math.round(Number(s.scrap)||0));
 var food=Math.max(0,Number(s.food)||0);
 var water=Math.max(0,Number(s.water)||0);
 var ammo=Math.max(0,Number(s.ammo)||0);
 var chapter=clamp(Math.round(Number(s.chapter)||1),1,7);
 var label=phase==="day"?"Dawn brief":
  phase==="dusk"?"Dusk brief":"Night brief";
 var action;
 if(phase==="night"){
  action=corePct<35?
   "Repair between waves; stay near the core":
   "Hold the core; watch the breach line";
 }else if(phase==="dusk"){
  action=wood+scrap>=18?
   "Spend stock on the weakest side before dark":
   "Repair, refuel, then take position";
 }else if(day===1&&chapter===1){
  action="Loot close first; be home before dusk";
 }else if(corePct<35){
  action="Repair the core before ranging far";
 }else if(food<=1||water<=1){
  action="Prioritise food and water today";
 }else if(ammo<18){
  action="Find ammunition before night";
 }else{
  action="Loot wide; return with daylight to spare";
 }
 return {day:day,phase:phase,label:label,
  coreHP:Math.round(coreHP),coreMax:coreMax,
  corePct:corePct,wood:wood,scrap:scrap,
  action:action,
  text:"Day "+day+" · "+label+" · Core "+
   Math.round(coreHP)+"/"+coreMax+
   " · Wood "+wood+" · Scrap "+scrap+
   " · "+action};
}
function liveBrief(){
 return briefFor({day:window.G?G.day:1,
  phase:window.G?G.phase:"day",
  coreHP:window.G?G.coreHP:240,
  coreMax:window.G?G.coreMax:350,
  wood:resNow("wood"),scrap:resNow("scrap"),
  food:resNow("food"),water:resNow("water"),
  ammo:resNow("ammo"),chapter:chapterNow()});
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r65brief{position:fixed;left:50%;top:86px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .6s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(146,156,112,.42);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r65brief b{color:#d4b96a}"+
 "#r65brief .act{color:#b9c4a4}"+
 "@media (max-width:760px){#r65brief{top:74px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function briefEl(){
 var el=document.getElementById("r65brief");
 if(!el){
  el=document.createElement("div");
  el.id="r65brief";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function showBrief(seconds){
 S.briefUntil=Date.now()+(seconds||16)*1000;
 S.briefsShown++;storePrefs();
}
function briefTick(){
 var el=briefEl();
 var playing=!!(window.G&&G.playing);
 var day=window.G?Number(G.day)||1:1;
 if(playing&&!S.wasPlaying&&S.brief)
  showBrief(day===1?20:16);
 if(playing&&S.lastDay&&day>S.lastDay&&
    G.phase==="day"&&S.brief)
  showBrief(16);
 if(playing)S.lastDay=day;
 S.wasPlaying=playing;
 var on=S.brief&&playing&&!G.sheetOpen&&
  !G.modalOpen&&Date.now()<S.briefUntil;
 if(!on){el.style.opacity="0";return}
 var b=liveBrief();
 var html="Day "+b.day+" &middot; "+esc(b.label)+
  " &middot; Core <b>"+b.coreHP+"/"+b.coreMax+
  "</b> &middot; Wood "+b.wood+" &middot; Scrap "+
  b.scrap+" &middot; <span class='act'>"+
  esc(b.action)+"</span>";
 if(html!==S.lastBriefHTML){
  el.innerHTML=html;S.lastBriefHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== key-to-callback latency watch ===== */
function latencyVerdict(samples){
 var clean=(samples||[]).filter(function(v){
  return typeof v==="number"&&isFinite(v)&&
   v>=0&&v<1000}).slice().sort(function(a,b){
   return a-b});
 if(clean.length<8)
  return {ready:false,samples:clean.length,
   text:"warming up ("+clean.length+
    "/8 movement keys timed)"};
 function pct(q){
  return clean[Math.min(clean.length-1,
   Math.floor(q*clean.length))];
 }
 var median=Math.round(pct(.5)*10)/10;
 var p95=Math.round(pct(.95)*10)/10;
 var verdict=median<=20?"crisp":
  median<=34?"playable; balanced preset may help":
  "sluggish; balanced preset advised";
 return {ready:true,samples:clean.length,
  median:median,p95:p95,text:verdict};
}
function latencyText(){
 var v=latencyVerdict(S.latency);
 if(!v.ready)return v.text;
 return "median "+v.median+"ms, p95 "+v.p95+
  "ms over "+v.samples+" keys: "+v.text;
}
function bindLatency(){
 if(S._latencyBound)return;
 S._latencyBound=true;
 window.addEventListener("keydown",function(e){
  if(!window.G||!G.playing||e.repeat)return;
  var k=String(e.key||"").toLowerCase();
  if(["w","a","s","d","arrowup","arrowdown",
      "arrowleft","arrowright"," ","e","f"]
      .indexOf(k)<0)return;
  var t0=performance.now();
  requestAnimationFrame(function(t1){
   var ms=t1-t0;
   if(ms>=0&&ms<250){
    S.latency.push(Math.round(ms*10)/10);
    if(S.latency.length>120)S.latency.shift();
   }
  });
 },{passive:true});
}


/* ===== mesh helpers ===== */
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r65bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r65cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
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
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== battery exchange: grows by chapter, stock visible ===== */
function cellsFor(elec){
 return clamp(Math.floor(elec),0,12);
}
function cansFor(fuel){
 return clamp(Math.floor(fuel/2),0,8);
}
function buildBattery(){
 if(S.battery||!window.scene)return;
 var g=new BABYLON.TransformNode("r65battery",scene);
 var wood=mat("r65b_wood","#7a5c3a"),
  darkWood=mat("r65b_dwood","#54402a"),
  steel=mat("r65b_steel","#454e4a"),
  iron=mat("r65b_iron","#2e3436"),
  olive=mat("r65b_olive","#596348"),
  cream=mat("r65b_cream","#ddd6c2"),
  red=mat("r65b_red","#94452e"),
  amber=mat("r65b_amber","#d58b45"),
  cellM=mat("r65b_cell","#383d38"),
  panelM=mat("r65b_panel","#2c3a42"),
  cableM=mat("r65b_cable","#23282a");
 bx(g,0,.07,0,9.6,.14,7.6,
  mat("r65b_gravel","#6e6a5e"));
 /* chapter 1: bench, cell rack, fuel cans */
 bx(g,-2.6,.55,1.8,3.4,.18,1.2,wood);
 [[-4.1,1.35],[-1.1,1.35],[-4.1,2.25],[-1.1,2.25]]
  .forEach(function(p){
   bx(g,p[0],.28,p[1],.16,.56,.16,darkWood)});
 bx(g,-3.4,.95,1.8,1.1,.62,.8,olive);
 bx(g,-3.4,1.3,1.8,.8,.1,.55,iron);
 bx(g,-1.9,.82,1.8,.7,.36,.6,red);
 segment(g,[-3.0,1.25,1.5],[-2.2,.95,1.7],.05,cableM);
 /* rack frame */
 [[.4,-2.6],[4.0,-2.6],[.4,-1.2],[4.0,-1.2]]
  .forEach(function(p){
   bx(g,p[0],1.15,p[1],.16,2.3,.16,steel)});
 [.35,1.15,1.95].forEach(function(y){
  bx(g,2.2,y,-1.9,3.9,.12,1.7,darkWood)});
 /* twelve cells: three shelves of four, tracks elec */
 S.cells=[];
 for(var ci=0;ci<12;ci++){
  var shelf=Math.floor(ci/4),col=ci%4;
  var cell=stageNode(g,"r65cell");
  cell.position.set(.95+col*.85,.41+shelf*.8,-1.9);
  bx(cell,0,.26,0,.62,.52,.95,cellM);
  bx(cell,0,.56,0,.5,.08,.8,olive);
  cy(cell,-.16,.66,-.22,.12,.14,red,8);
  cy(cell,.16,.66,-.22,.12,.14,iron,8);
  S.cells.push(cell);
 }
 /* eight fuel cans along the south edge, tracks fuel */
 S.cans=[];
 for(var fi=0;fi<8;fi++){
  var can=stageNode(g,"r65can");
  can.position.set(-3.6+fi*.95,0,3.1);
  bx(can,0,.42,0,.62,.84,.42,fi%2?red:amber);
  bx(can,0,.92,0,.4,.14,.3,iron);
  segment(can,[-.24,.72,.22],[.24,.2,.22],.07,iron);
  S.cans.push(can);
 }
 bx(g,3.9,.5,2.2,1.2,1.0,1.2,wood,.35);
 cy(g,-4.0,.55,-2.4,1.0,1.1,steel,12);
 /* chapter 2: second rack and cable spool */
 var st2=stageNode(g,"r65battery_ch2");
 [[-4.2,-2.9],[-.8,-2.9],[-4.2,-1.5],[-.8,-1.5]]
  .forEach(function(p){
   bx(st2,p[0],1.0,p[1],.16,2.0,.16,steel)});
 [.35,1.05,1.75].forEach(function(y){
  bx(st2,-2.5,y,-2.2,3.7,.12,1.6,darkWood)});
 for(var bi=0;bi<6;bi++){
  bx(st2,-3.8+(bi%3)*1.25,.68+Math.floor(bi/3)*.7,
   -2.2,.85,.55,1.05,bi%2?olive:cellM);
 }
 var spool=cy(st2,4.1,.75,.2,1.5,.7,darkWood,14);
 spool.rotation.z=Math.PI/2;
 var spool2=cy(st2,4.1,.75,.2,1.15,.78,cableM,14);
 spool2.rotation.z=Math.PI/2;
 segment(st2,[3.7,.4,.2],[2.4,.25,-1.2],.06,cableM);
 S.batteryStages[2]=st2;
 /* chapter 3: solar canopy over the racks */
 var st3=stageNode(g,"r65battery_ch3");
 [[-4.3,-3.2],[4.3,-3.2],[-4.3,-.6],[4.3,-.6]]
  .forEach(function(p){
   bx(st3,p[0],1.7,p[1],.18,3.4,.18,steel)});
 for(var pi=0;pi<4;pi++){
  var panel=bx(st3,-3.25+pi*2.17,3.55,-1.9,
   2.0,.1,2.9,panelM);
  panel.rotation.x=.3;
  var frame=bx(st3,-3.25+pi*2.17,3.47,-1.9,
   2.1,.07,3.0,iron);
  frame.rotation.x=.3;
 }
 segment(st3,[4.3,3.2,-.8],[4.3,.6,.2],.05,cableM);
 S.batteryStages[3]=st3;
 /* chapter 4: inverter cabinet and gauges */
 var st4=stageNode(g,"r65battery_ch4");
 bx(st4,.2,1.05,.9,1.7,2.1,.9,olive);
 bx(st4,.2,2.18,.9,1.85,.16,1.0,iron);
 [-.35,.2,.75].forEach(function(x,i){
  var gauge=cy(st4,x,1.55,1.38,.42,.08,cream,14);
  gauge.rotation.x=Math.PI/2;
  segment(st4,[x,1.55,1.44],
   [x+(i-1)*.12,1.68,1.44],.035,iron);
 });
 bx(st4,.2,.75,1.38,1.2,.5,.06,iron);
 segment(st4,[.9,.35,.9],[2.0,.25,-1.0],.06,cableM);
 S.batteryStages[4]=st4;
 /* chapter 5: banner, charge lights, lanterns */
 var st5=stageNode(g,"r65battery_ch5");
 bx(st5,-4.4,2.1,2.9,.16,4.2,.16,darkWood);
 bx(st5,4.4,2.1,2.9,.16,4.2,.16,darkWood);
 bx(st5,0,3.85,2.9,5.8,.72,.07,cream);
 bx(st5,-2.0,3.85,2.95,1.6,.72,.04,olive);
 bx(st5,2.0,3.85,2.95,1.6,.72,.04,amber);
 S.chargeMats=[];
 [-1.35,-.45,.45,1.35].forEach(function(x,i){
  var cm=mat("r65b_charge"+i,"#f2d49a","#000000");
  S.chargeMats.push(cm);
  bx(st5,x,3.3,2.9,.34,.24,.12,cm);
 });
 S.batteryLampMat=mat("r65b_lamp","#f2d49a","#000000");
 [-3.6,3.6].forEach(function(x){
  segment(st5,[x,4.15,2.9],[x,3.55,2.9],.04,iron);
  bx(st5,x,3.35,2.9,.3,.42,.3,S.batteryLampMat);
 });
 S.batteryStages[5]=st5;
 g.position.set(26,0,-8);
 g.rotation.y=-.35;
 finish(g);
 S.battery=g;
 refreshBattery();
}
function refreshBattery(forceElec,forceFuel,forceChapter){
 if(!S.battery)return {parts:0,cells:0,cans:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var elec=forceElec!=null?forceElec:resNow("elec");
 var fuel=forceFuel!=null?forceFuel:resNow("fuel");
 [2,3,4,5].forEach(function(n){
  if(S.batteryStages[n])
   S.batteryStages[n].setEnabled(chapter>=n);
 });
 var cells=cellsFor(elec),cans=cansFor(fuel);
 S.cells.forEach(function(c,i){
  c.setEnabled(i<cells)});
 S.cans.forEach(function(c,i){
  c.setEnabled(i<cans)});
 S.batteryChapter=chapter;S.cellsOn=cells;
 S.cansOn=cans;S.elecOn=elec;
 S.batteryParts=countVisible(S.battery);
 return {parts:S.batteryParts,cells:cells,cans:cans,
  chapter:chapter};
}
function batteryTick(now){
 var lit=S.elecOn>0&&S.batteryChapter>=5&&
  !extrasOff();
 S.chargeMats.forEach(function(m,i){
  var wave=reducedMotion()?0.7:
   .45+.4*Math.sin(now/700+i*1.4);
  var glow=lit?clamp(wave,0,1):0;
  m.emissiveColor=new BABYLON.Color3(
   glow,glow*.68,glow*.3);
 });
 if(S.batteryLampMat)
  S.batteryLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.batteryChapter>=5)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.tidalLampMat)
  S.tidalLampMat.emissiveColor=
   (S.lamp&&isDark()&&!extrasOff())?
   new BABYLON.Color3(.9,.6,.26):
   new BABYLON.Color3(0,0,0);
 var foamOn=!extrasOff()&&!reducedMotion();
 S.foam.forEach(function(strip,i){
  strip.setEnabled(foamOn);
  if(!foamOn)return;
  var t=((now/3600)+i*.22)%1;
  strip.position.z=strip.userData.z0+t*7;
  strip.scaling.x=.7+t*.8;
 });
}

/* ===== tidal station: south-east horizon ===== */
function buildTidal(){
 if(S.tidal||!window.scene)return;
 var g=new BABYLON.TransformNode("r65tidal",scene);
 var stone=mat("r65t_stone","#6b6e66"),
  pale=mat("r65t_pale","#9a9c90"),
  darkStone=mat("r65t_dstone","#4c4f4a"),
  wood=mat("r65t_wood","#7a5c3a"),
  darkWood=mat("r65t_dwood","#54402a"),
  steel=mat("r65t_steel","#454e4a"),
  dark=mat("r65t_dark","#23282a"),
  rust=mat("r65t_rust","#7a4a34"),
  red=mat("r65t_red","#94452e"),
  cream=mat("r65t_cream","#ddd6c2"),
  water=mat("r65t_water","#46666e"),
  foamM=mat("r65t_foam","#cfd8c8",null,.55);
 [[0,0,84,3.2],[22,16,38,2.2],[-22,14,40,2.4],
  [16,-18,32,2.0],[-17,-19,34,2.2]].forEach(
  function(r,i){
   var m=bx(g,r[0],r[3]/2-.7,r[1],r[2],r[3],
    r[2]*.7,stone,i*.28);
   m.rotation.z=(i%3-1)*.03;
  });
 bx(g,0,.1,10,64,.2,40,
  mat("r65t_gravel","#6e6a5e"));
 /* breakwater arms reaching into the water */
 [-1,1].forEach(function(side){
  for(var i=0;i<6;i++){
   var seg=bx(g,side*(18+i*6.4),.9,22+i*3.4,
    7.5,1.8,3.2,i%2?darkStone:stone,side*.5);
   seg.rotation.z=side*.02;
  }
 });
 bx(g,0,.35,30,52,.7,18,water);
 /* powerhouse hall */
 bx(g,0,4.2,-8,34,8.4,15,cream);
 bx(g,0,8.9,-8,36,1.1,17,rust);
 bx(g,0,9.8,-8,30,.8,13,darkStone);
 for(var wi=0;wi<6;wi++)
  bx(g,-13.5+wi*5.4,5.6,-.35,3.2,3.6,.2,dark);
 bx(g,0,2.2,-.35,4.4,4.4,.22,steel);
 /* sluice gates and turbines */
 S.foam=[];
 [-11,0,11].forEach(function(x,i){
  bx(g,x,2.4,4.5,7.5,4.8,2.2,steel);
  for(var bar=0;bar<4;bar++)
   bx(g,x-2.7+bar*1.8,2.4,5.7,.35,4.4,.3,dark);
  var turbine=cy(g,x,2.6,8.2,3.6,2.4,rust,14);
  turbine.rotation.x=Math.PI/2;
  var hub=cy(g,x,2.6,9.6,1.1,.6,dark,10);
  hub.rotation.x=Math.PI/2;
  for(var blade=0;blade<3;blade++){
   var bl=bx(g,x,2.6,9.75,.5,3.0,.14,pale);
   bl.rotation.z=blade*Math.PI*2/3+i*.4;
  }
  var strip=bx(g,x,.78,11,5.6,.16,1.5,foamM);
  strip.userData={z0:10.5};
  S.foam.push(strip);
 });
 /* gantry crane over the gates */
 [-16,16].forEach(function(x){
  bx(g,x,7.5,5,.8,15,.8,rust)});
 bx(g,0,15.2,5,34,.7,.7,rust);
 segment(g,[-16,15.4,5],[0,11.5,5],.14,steel);
 segment(g,[16,15.4,5],[0,11.5,5],.14,steel);
 segment(g,[6,15,5],[6,9.4,5],.07,dark);
 bx(g,6,8.9,5,2.2,1.0,2.2,pale);
 /* keeper hut, sign, lamp, crates, fence */
 bx(g,22,1.8,-6,5.2,3.6,4.2,wood);
 bx(g,22,3.85,-6,5.8,.5,4.8,red);
 bx(g,22,2.2,-3.85,1.8,1.2,.16,dark);
 bx(g,20.6,1.2,-3.85,1.0,2.4,.14,darkWood);
 cy(g,-25,5.2,-2,.45,10.4,steel,10);
 bx(g,-25,10.0,-2,6.0,2.0,.3,red);
 bx(g,-25,10.0,-2.2,4.8,1.2,.12,cream);
 S.tidalLampMat=mat("r65t_lamp","#f2d49a","#000000");
 cy(g,14,3.6,14,.22,7.2,steel,8);
 segment(g,[14,7.1,14],[12.6,7.1,14],.12,steel);
 bx(g,12.4,6.85,14,.55,.4,.55,S.tidalLampMat);
 [[-20,10],[-18.2,11.8],[25,4]].forEach(
  function(p,i){
   bx(g,p[0],.85,p[1],1.7,1.7,1.7,
    i%2?wood:pale,i*.45);
  });
 for(var fp=0;fp<12;fp++)
  bx(g,-27.5+fp*5,.8,18,.18,1.6,.18,wood);
 segment(g,[-27.5,1.35,18],[27.5,1.35,18],.08,wood);
 g.position.set(128,0,-128);
 g.rotation.y=.72;
 finish(g);
 S.tidal=g;
 S.tidalParts=g.getChildMeshes().length;
}

/* ===== save chain audit ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);
 });
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){
   if(pos<last)ordered=false;
   last=pos;
  }
 });
 var finalOk=false;
 var tail=code.split("~R65~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&
   checksum(parts[0])===parts[1];
 }
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)
  problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,
  finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};
}
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;
   ta.style.cssText="position:fixed;opacity:0";
   document.body.appendChild(ta);
   ta.select();
   var ok=document.execCommand("copy");
   ta.remove();
   return !!ok;
  }catch(e){return false}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(text)
   .then(function(){return true})
   .catch(function(){return fallback()});
 }
 return Promise.resolve(fallback());
}
function copyAudit(){
 if(!window.DF||!DF.exportSave){
  toast("<b>Save audit:</b> save chain not ready.",
   4200);
  return Promise.resolve(false);
 }
 var code=DF.exportSave();
 var audit=auditSaveChain(code);
 var fp="";
 try{
  if(window.DF64&&DF64.fingerprint)
   fp=DF64.fingerprint(code).tag;
 }catch(e){}
 var text="Dead Frequency save chain audit\n"+
  "Result: "+(audit.ok?"PASS":"CHECK")+" - "+
  audit.text+"\nLength: "+audit.length+
  " chars\nFingerprint: "+(fp||"unavailable")+
  "\nBrief: "+liveBrief().text;
 return copyText(text).then(function(ok){
  if(ok){
   S.auditsCopied++;storePrefs();
   playSample("ui-click1",.3);
   toast("<b>Save audit copied.</b> "+
    esc(audit.text)+".",5600);
   refreshSections();
  }
  return ok;
 });
}
function copyReport(){
 return copyText("Dead Frequency laptop report\n"+
  "Key-to-callback latency: "+latencyText()+
  "\nQuality "+(window.G?G.quality:"?")+
  "\nBriefs shown "+S.briefsShown+
  ", save audits copied "+S.auditsCopied)
  .then(function(ok){
   if(ok){
    toast("<b>Laptop report copied.</b>",3800);
    playSample("ui-click1",.3);
   }
   return ok;
  });
}
function exchangeSoundTick(){
 if(!S.sounds||!window.G||!G.playing||!window.PL)
  return;
 if(G.phase==="night")return;
 if(Date.now()-S.lastSoundAt<75000)return;
 if(Math.random()>.015)return;
 if(Math.hypot(PL.x-26,PL.z+8)>=14)return;
 S.lastSoundAt=Date.now();
 playSample("clink"+(1+Math.floor(Math.random()*3)),
  .13);
}


/* ===== truck range kit: fuel reads on the vehicle ===== */
function pipsFor(fuel){
 return clamp(Math.ceil((Number(fuel)||0)/20),0,5);
}
function buildVehicleKit(){
 if(S.vehKit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r65vehkit",scene);
 g.parent=truck;
 var steel=mat("r65v_steel","#454e4a"),
  iron=mat("r65v_iron","#2e3436"),
  olive=mat("r65v_olive","#596348"),
  amber=mat("r65v_amber","#d58b45"),
  rubber=mat("r65v_rubber","#23282a"),
  cream=mat("r65v_cream","#ddd6c2");
 /* rear range board with five fuel pips */
 bx(g,0,1.28,-2.62,1.7,.52,.1,iron);
 bx(g,0,1.28,-2.68,1.5,.36,.04,cream);
 S.vehPips=[];
 for(var i=0;i<5;i++){
  var pm=mat("r65v_pip"+i,"#d4b96a","#000000");
  bx(g,-.56+i*.28,1.28,-2.72,.2,.24,.05,pm);
  S.vehPips.push(pm);
 }
 /* tow cable coiled on the tailgate */
 var coil=cy(g,.95,.95,-2.55,.62,.18,steel,14);
 coil.rotation.x=Math.PI/2;
 var coil2=cy(g,.95,.95,-2.62,.4,.1,iron,12);
 coil2.rotation.x=Math.PI/2;
 segment(g,[.95,.7,-2.55],[.55,.35,-2.7],.05,steel);
 /* mud flaps behind the rear wheels */
 [-.92,.92].forEach(function(x){
  bx(g,x,.42,-1.95,.52,.72,.08,rubber);
  bx(g,x,.78,-1.95,.56,.1,.1,olive);
 });
 /* roof beacon on a short mast */
 bx(g,0,2.32,.55,.09,.42,.09,iron);
 S.vehBeaconMat=mat("r65v_beacon","#f2d49a","#000000");
 bx(g,0,2.62,.55,.3,.2,.3,S.vehBeaconMat);
 /* side steps and jerry-can straps */
 [-1.08,1.08].forEach(function(x){
  bx(g,x,.48,.35,.3,.09,1.5,steel);
  bx(g,x,.86,-1.15,.12,.5,.62,amber);
  bx(g,x,.86,-1.15,.16,.12,.66,iron);
 });
 finish(g);
 S.vehKit=g;
 S.vehKitParts=g.getChildMeshes().length;
 refreshVehicleKit();
}
function refreshVehicleKit(forceFuel,forceHp){
 if(!S.vehKit)return {parts:0,pips:0};
 var fuel=forceFuel,hp=forceHp;
 if(fuel==null||hp==null){
  try{
   var v=window.DF30&&DF30.state().vehicle;
   if(v){if(fuel==null)fuel=v.fuel;
    if(hp==null)hp=v.hp}
  }catch(e){}
 }
 var pips=pipsFor(fuel==null?62:fuel);
 S.vehPips.forEach(function(m,i){
  var on=i<pips;
  var low=(fuel==null?62:fuel)<20;
  m.emissiveColor=on?
   (low?new BABYLON.Color3(.8,.3,.18):
    new BABYLON.Color3(.85,.62,.25)):
   new BABYLON.Color3(0,0,0);
 });
 S.vehPipsOn=pips;
 S.vehKit.setEnabled(S.vehKitOn);
 return {parts:S.vehKitParts,pips:pips,
  hp:hp==null?null:Math.round(hp)};
}
function vehicleTick(now){
 if(S.vehBeaconMat){
  var driving=false;
  try{driving=!!(window.DF30&&DF30.state().driving)}
  catch(e){}
  var pulse=reducedMotion()?.8:
   .55+.45*Math.sin(now/420);
  var glow=driving&&!extrasOff()?pulse:0;
  S.vehBeaconMat.emissiveColor=
   new BABYLON.Color3(glow,glow*.62,glow*.24);
 }
}

/* ===== building footing readout ===== */
function buildReadout(placing,structures){
 if(!placing)return null;
 var x=Number(placing.x)||0,z=Number(placing.z)||0;
 var coreDist=Math.hypot(x-4,z+3);
 var nearest=null;
 (structures||[]).forEach(function(st){
  if(!st||st.dead)return;
  var d=Math.hypot(x-st.x,z-st.z);
  if(!nearest||d<nearest.dist)
   nearest={dist:d,dx:Math.abs(x-st.x),
    dz:Math.abs(z-st.z),
    type:String(st.type||"structure")};
 });
 var square=nearest?
  Math.min(nearest.dx,nearest.dz)<.35:false;
 return {type:String(placing.type||"structure"),
  coreDist:Math.round(coreDist*10)/10,
  inRange:coreDist<=36,
  nearest:nearest?Math.round(nearest.dist*10)/10:null,
  nearestType:nearest?nearest.type:null,
  square:square,
  text:(coreDist<=36?"Within build range":
   "Beyond the 36m build limit")+
   " · core "+(Math.round(coreDist*10)/10)+"m"+
   (nearest?" · nearest "+nearest.type+" "+
    (Math.round(nearest.dist*10)/10)+"m"+
    (square?" · square to it":""):"")};
}
function guideEl(){
 var el=document.getElementById("r65guide");
 if(!el){
  el=document.createElement("div");
  el.id="r65guide";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(196px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.84);"+
   "border:1px solid rgba(146,156,112,.42);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function buildGuideTick(){
 var el=guideEl();
 var placing=null,structures=[];
 try{placing=typeof ad!=="undefined"?ad:null}catch(e){}
 try{structures=typeof structs!=="undefined"?structs:[]}
 catch(e){}
 var on=S.buildGuide&&placing&&window.G&&G.playing&&
  !G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=buildReadout(placing,structures);
 if(!r){el.style.opacity="0";return}
 var html=esc(r.type)+" &middot; "+
  (r.inRange?"<b style='color:#8da77c'>in range</b>":
   "<b style='color:#bc5146'>too far</b>")+
  " &middot; core "+r.coreDist+"m / 36m"+
  (r.nearest!=null?" &middot; nearest "+
   esc(r.nearestType)+" "+r.nearest+"m"+
   (r.square?" &middot; square":""):"");
 if(html!==S.lastGuideHTML){
  el.innerHTML=html;S.lastGuideHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var auditText="not ready";
 try{
  if(window.DF&&DF.exportSave)
   auditText=auditSaveChain(DF.exportSave()).text;
 }catch(e){}
 return "<div id='"+idPrefix+"65' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>KEEPER'S BRIEF · BATTERY "+
  "EXCHANGE · TIDAL STATION · ROUND 65</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Keeper's brief "+(S.brief?"ON":"OFF")+" · "+
  S.briefsShown+" shown, one line then gone<br>"+
  "Battery exchange chapter "+
  Math.max(1,S.batteryChapter)+"/7 · "+
  Math.max(0,S.cellsOn)+"/12 cells (elec), "+
  Math.max(0,S.cansOn)+"/8 cans (fuel)<br>"+
  "Tidal station south-east horizon · "+
  S.tidalParts+" parts, lamp "+
  (S.lamp?"on":"off")+"<br>"+
  "Truck range kit · "+S.vehKitParts+" parts, "+
  Math.max(0,S.vehPipsOn)+"/5 fuel pips lit<br>"+
  "Build footing readout "+
  (S.buildGuide?"ON":"OFF")+
  " while placing<br>"+
  "Save chain audit: "+esc(auditText)+
  " ("+S.auditsCopied+" copied)<br>"+
  "Laptop key-to-callback: "+esc(latencyText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r65='brief'>Brief "+
  (S.brief?"off":"on")+"</button>"+
  "<button data-r65='showbrief'>Show brief now</button>"+
  "<button data-r65='sounds'>Exchange sounds "+
  (S.sounds?"off":"on")+"</button>"+
  "<button data-r65='lamp'>Tidal lamp "+
  (S.lamp?"off":"on")+"</button>"+
  "<button data-r65='buildGuide'>Build readout "+
  (S.buildGuide?"off":"on")+"</button>"+
  "<button data-r65='vehKitOn'>Truck kit "+
  (S.vehKitOn?"off":"on")+"</button>"+
  "<button data-r65='audit'>Copy save audit</button>"+
  "<button data-r65='copyreport'>Copy laptop report</button>"+
  "<button data-r65='balanced'>Laptop balanced preset</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r65]").forEach(
  function(b){
   var act=b.getAttribute("data-r65");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="audit"){copyAudit();return}
    if(act==="copyreport"){copyReport();return}
    if(act==="showbrief"){showBrief(16);return}
    if(act==="balanced"){
     if(window.DF53&&DF53.laptopBalanced)
      DF53.laptopBalanced();
     return;
    }
    S[act]=!S[act];storePrefs();
    refreshVehicleKit();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"65"))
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
   var old=c.querySelector("#"+pair[1]+"65");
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

/* ===== R65 save trailer ===== */
function trailerData(){
 return {v:1,brief:S.brief,sounds:S.sounds,
  lamp:S.lamp,buildGuide:S.buildGuide,
  vehKitOn:S.vehKitOn,briefsShown:S.briefsShown,
  auditsCopied:S.auditsCopied};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["brief","sounds","lamp","buildGuide",
   "vehKitOn"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 ["briefsShown","auditsCopied"].forEach(
  function(k){
   if(typeof data[k]==="number"&&isFinite(data[k]))
    S[k]=clamp(Math.round(data[k]),0,1e6)});
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF64&&DF64.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R65~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R65~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 65 trailer was corrupt and was skipped.",
     5600);
   }
  }
  S.wasPlaying=false;S.lastDay=0;
  refreshBattery();refreshVehicleKit();
  refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{batteryTick(now||performance.now());
  vehicleTick(now||performance.now());
  if(S.frame%3===0)buildGuideTick()}
 catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF64&&
      DF64.state().ready))
  return;
 S.ready=true;
 css();watchPanels();bindLatency();
 buildBattery();buildTidal();buildVehicleKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.battery)buildBattery();
   if(!S.tidal)buildTidal();
   if(!S.vehKit)buildVehicleKit();
   watchPanels();briefTick();
   refreshBattery();refreshVehicleKit();
   if(S.tick%4===0)exchangeSoundTick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest65/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("keepers-brief",function(){
  var first=briefFor({day:1,phase:"day",chapter:1,
   coreHP:240,coreMax:350,wood:12,scrap:10,
   food:2,water:2,ammo:42});
  var hurt=briefFor({day:4,phase:"day",chapter:3,
   coreHP:70,coreMax:350,wood:20,scrap:14,
   food:5,water:5,ammo:60});
  var dusk=briefFor({day:4,phase:"dusk",chapter:3,
   coreHP:300,coreMax:350,wood:12,scrap:9,
   food:5,water:5,ammo:60});
  var night=briefFor({day:7,phase:"night",chapter:7,
   coreHP:90,coreMax:350,wood:0,scrap:0,
   food:1,water:1,ammo:20});
  return /Loot close first/.test(first.action)&&
   /Repair the core/.test(hurt.action)&&
   /weakest side/.test(dusk.action)&&
   /between waves/.test(night.action)?
   first.text+" | "+dusk.action:false;
 });
 step("battery-growth",function(){
  buildBattery();
  var f1=refreshBattery(0,0,1);
  var f4=refreshBattery(6,8,4);
  var f6=refreshBattery(20,30,6);
  refreshBattery();
  return f1.cells===0&&f1.cans===0&&
   f4.cells===6&&f4.cans===4&&
   f6.cells===12&&f6.cans===8&&
   f6.parts>f4.parts&&f4.parts>f1.parts?
   "cells 0, 6, 12 with elec; cans 0, 4, 8 "+
   "with fuel; parts grow "+f1.parts+" to "+
   f4.parts+" to "+f6.parts:false;
 });
 step("tidal-station",function(){
  buildTidal();
  return S.tidal&&S.tidalParts>=70&&
   S.tidalLampMat&&S.foam.length===3?
   S.tidalParts+" parts south-east horizon, "+
   "breakwater, sluices, turbines, foam, lamp":false;
 });
 step("save-chain-audit",function(){
  var payload=btoa(JSON.stringify({v:1}));
  var good="core"+EXPECTED.slice(0,-1).join("x")+
   "~R65~"+payload+"~"+checksum(payload);
  var bad="core~R65~"+payload+"~wrong";
  var a=auditSaveChain(good),b=auditSaveChain(bad);
  return a.ok&&a.markers===EXPECTED.length&&
   !b.ok&&b.missing.length>0&&!b.finalOk?
   "complete ordered chain passes; missing "+
   "markers and bad checksum are named":false;
 });
 step("key-latency",function(){
  var warm=latencyVerdict([9,10,11]);
  var crisp=latencyVerdict(
   [8,9,10,11,12,13,14,15,16,30]);
  var sluggish=latencyVerdict(
   [38,40,42,44,46,48,50,55,60,70]);
  return !warm.ready&&crisp.ready&&
   crisp.median<=20&&sluggish.median>34&&
   /sluggish/.test(sluggish.text)?
   "crisp median "+crisp.median+"ms; sluggish "+
   "median "+sluggish.median+"ms; live: "+
   latencyText():false;
 });
 step("truck-range-kit",function(){
  buildVehicleKit();
  var empty=refreshVehicleKit(0,40);
  var half=refreshVehicleKit(50,80);
  var full=refreshVehicleKit(100,100);
  refreshVehicleKit();
  return S.vehKit&&S.vehKitParts>=18&&
   empty.pips===0&&half.pips===3&&full.pips===5?
   S.vehKitParts+" parts on the truck; fuel pips "+
   "0, 3, 5 at empty, half, full":false;
 });
 step("build-footing-readout",function(){
  var near=buildReadout({type:"wall",x:10,z:-3},
   [{type:"gate",x:10.1,z:2,dead:false},
    {type:"turret",x:30,z:20,dead:false}]);
  var far=buildReadout({type:"wall",x:60,z:40},[]);
  return near.inRange&&near.coreDist===6&&
   near.nearestType==="gate"&&near.square&&
   !far.inRange&&/36m/.test(far.text)?
   near.text+" | "+far.text:false;
 });
 step("export-chain-r65",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R65 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r65proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 65 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 65\n"+
  JSON.stringify(DF65.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF65={briefFor:briefFor,liveBrief:liveBrief,
 showBrief:showBrief,refreshBattery:refreshBattery,
 cellsFor:cellsFor,cansFor:cansFor,
 auditSaveChain:auditSaveChain,
 latencyVerdict:latencyVerdict,
 latencyText:latencyText,copyAudit:copyAudit,
 refreshVehicleKit:refreshVehicleKit,
 pipsFor:pipsFor,buildReadout:buildReadout,
 state:function(){
  return {ready:S.ready,
   brief:S.brief,briefsShown:S.briefsShown,
   battery:!!S.battery,batteryParts:S.batteryParts,
   batteryChapter:S.batteryChapter,
   cellsOn:S.cellsOn,cansOn:S.cansOn,
   tidal:!!S.tidal,tidalParts:S.tidalParts,
   lamp:S.lamp,buildGuide:S.buildGuide,
   vehKit:!!S.vehKit,vehKitParts:S.vehKitParts,
   vehPipsOn:S.vehPipsOn,
   auditsCopied:S.auditsCopied,
   latency:latencyText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 66: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the first watch order. One slim plate on
     Day 1 only, in the same slot as the keeper's brief so
     the two never stack: move out, search three crates,
     build two pieces, get home before dusk. Each step is
     read from the real run state, the plate retires for
     good when the watch is done, and finishing it fires a
     milestone autosave.
   - Save: autosave watchdog. The 45 second timer, phase
     changes and tab-hide already save; the watchdog only
     acts when a live, visible, unsuspended run has gone
     75 seconds with no autosave, which means something
     stalled. It retries with backoff and reports save
     freshness in the panel instead of guessing.
   - Laptop: frame pacing ledger. Real frame times while
     playing are kept as median, p95 and jank share, and
     one button applies a steady-laptop render scale
     derived from the measured p95 (balanced preset plus
     a bounded scaling step), with the previous scale
     kept for one-click restore. Nothing retunes itself
     mid-fight.
   - Upgrades visible: a field infirmary north-east of
     the base grows privacy screens, a sterilizer, IV
     stands, canopy and a cross banner by chapter; cots
     track chapter, medicine bottles track meds stock
     and water jugs track water. Spending or stocking
     shows on the shelves.
   - World: a ferry terminal on the west horizon, clock
     tower, gangway and a moored ferry that rides the
     swell; its lamp glows after dusk.
   - Vehicle: an armour kit on the truck itself. Bull
     bar, winch, snorkel and roof rails stay; the side
     plate pairs shed as hull drops, so damage reads
     from across the yard.
   - Building: a brace warning while placing, shown
     only when the weakest structure near the ghost is
     under 60 percent, naming it and its health so the
     repair happens before the horde finds it.
   - Atmosphere: recorded paper and timber creaks near
     the infirmary only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 watch:true,sounds:true,lamp:true,
 brace:true,armourOn:true,
 watchDone:false,watchStep:-1,travelled:0,
 lastPos:null,watchSeen:false,watchAutosaves:0,
 playingSince:0,wasPlaying:false,
 watchdogRecoveries:0,watchdogFails:0,
 nextWatchdogAt:0,lastWatchdogAt:0,
 frames:[],lastFrameAt:0,prevScale:null,
 steadyApplied:0,
 infirmary:null,infirmaryParts:0,infirmaryStages:{},
 infirmaryChapter:-1,cots:[],cotsOn:-1,
 bottles:[],bottlesOn:-1,jugs:[],jugsOn:-1,
 infirmaryLampMat:null,
 ferry:null,ferryParts:0,ferryLampMat:null,
 ferryBoat:null,
 armour:null,armourParts:0,platePairs:[],
 platesOn:-1,
 lastWatchHTML:"",lastBraceHTML:"",
 lastSoundAt:0,saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r66")||"null");
 if(p){
  ["watch","sounds","lamp","brace","armourOn",
   "watchDone"].forEach(
   function(k){if(p[k]===false)S[k]=false;
    if(k==="watchDone"&&p[k]===true)S[k]=true});
  ["watchAutosaves","watchdogRecoveries",
   "watchdogFails","steadyApplied"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r66",
  JSON.stringify({watch:S.watch,sounds:S.sounds,
   lamp:S.lamp,brace:S.brace,armourOn:S.armourOn,
   watchDone:S.watchDone,
   watchAutosaves:S.watchAutosaves,
   watchdogRecoveries:S.watchdogRecoveries,
   watchdogFails:S.watchdogFails,
   steadyApplied:S.steadyApplied}))}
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
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function resNow(k){
 var r=window.G&&G.res?G.res:window.RS;
 return r?Math.max(0,Number(r[k])||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
function copyText(text){
 function fallback(){
  try{
   var ta=document.createElement("textarea");
   ta.value=text;
   ta.style.cssText="position:fixed;opacity:0";
   document.body.appendChild(ta);
   ta.select();
   var ok=document.execCommand("copy");
   ta.remove();
   return !!ok;
  }catch(e){return false}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
  return navigator.clipboard.writeText(text)
   .then(function(){return true})
   .catch(function(){return fallback()});
 }
 return Promise.resolve(fallback());
}

/* ===== first watch order: Day 1, one plate, then gone ===== */
function watchOrder(s){
 s=s||{};
 var day=Math.max(1,Math.round(Number(s.day)||1));
 var chapter=clamp(Math.round(Number(s.chapter)||1),1,7);
 var travelled=Math.max(0,Number(s.travelled)||0);
 var loot=Math.max(0,Math.round(Number(s.loot)||0));
 var built=Math.max(0,Math.round(Number(s.built)||0));
 var distCore=Math.max(0,Number(s.distCore)||0);
 var phase=s.phase||"day";
 if(day>1||chapter>1)
  return {step:4,total:4,done:true,past:true,
   text:"First watch complete"};
 if(travelled<8)
  return {step:0,total:4,done:false,
   label:"Move out from the radio house",
   progress:Math.floor(travelled)+"/8m",
   text:"Move out from the radio house "+
    Math.floor(travelled)+"/8m"};
 if(loot<3)
  return {step:1,total:4,done:false,
   label:"Search crates",progress:loot+"/3",
   text:"Search crates "+loot+"/3"};
 if(built<2)
  return {step:2,total:4,done:false,
   label:"Build two pieces before dusk",
   progress:built+"/2",
   text:"Build two pieces before dusk "+built+"/2"};
 if(phase==="day"&&distCore>18)
  return {step:3,total:4,done:false,
   label:"Head home before dusk",
   progress:Math.round(distCore)+"m out",
   text:"Head home before dusk, "+
    Math.round(distCore)+"m out"};
 return {step:4,total:4,done:true,past:false,
  text:"First watch complete"};
}
function builtCount(){
 try{
  var list=typeof structs!=="undefined"?structs:[];
  return list.filter(function(st){
   return st&&!st.dead&&!st.initial}).length;
 }catch(e){
  return window.G?Math.max(0,Number(G.builtCount)||0):0;
 }
}
function liveWatch(){
 return watchOrder({
  day:window.G?G.day:1,chapter:chapterNow(),
  travelled:S.travelled,
  loot:window.G?G.lootCount:0,
  built:builtCount(),
  distCore:window.PL?
   Math.hypot(PL.x-4,PL.z+3):0,
  phase:window.G?G.phase:"day"});
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r66watch{position:fixed;left:50%;top:86px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .6s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(146,156,112,.42);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r66watch b{color:#d4b96a}"+
 "#r66watch .pip{display:inline-block;width:7px;"+
 "height:7px;margin:0 2px;background:#383d38;"+
 "vertical-align:1px}"+
 "#r66watch .pip.on{background:#929c70}"+
 "@media (max-width:760px){#r66watch{top:74px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function watchEl(){
 var el=document.getElementById("r66watch");
 if(!el){
  el=document.createElement("div");
  el.id="r66watch";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function briefVisible(){
 var b=document.getElementById("r65brief");
 return !!(b&&Number(b.style.opacity||0)>.1);
}
function watchTick(){
 var el=watchEl();
 var playing=!!(window.G&&G.playing);
 if(playing&&window.PL&&Number(G.day)===1){
  if(S.lastPos){
   var d=Math.hypot(PL.x-S.lastPos.x,
    PL.z-S.lastPos.z);
   if(d<3)S.travelled+=d;
  }
  S.lastPos={x:PL.x,z:PL.z};
 }else S.lastPos=null;
 var w=liveWatch();
 if(playing&&w.done&&!S.watchDone){
  S.watchDone=true;storePrefs();
  if(S.watchSeen&&!w.past){
   toast("<b>First watch complete.</b> "+
    "The yard is yours to hold tonight.",5200);
   playSample("ui-click1",.3);
   try{
    if(window.DF42&&DF42.autosave("first-watch"))
     S.watchAutosaves++;
   }catch(e){}
   storePrefs();
  }
 }
 var on=S.watch&&playing&&!S.watchDone&&
  Number(G.day)===1&&chapterNow()===1&&
  G.phase!=="night"&&!G.sheetOpen&&!G.modalOpen&&
  !briefVisible()&&!w.done;
 if(!on){el.style.opacity="0";return}
 S.watchSeen=true;
 var pips="";
 for(var i=0;i<4;i++)
  pips+="<span class='pip"+(i<w.step?" on":"")+
   "'></span>";
 var html="First watch "+pips+" <b>"+
  (w.step+1)+"/4</b> &middot; "+esc(w.label)+
  " &middot; "+esc(w.progress);
 if(html!==S.lastWatchHTML){
  el.innerHTML=html;S.lastWatchHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== autosave watchdog ===== */
function watchdogVerdict(s){
 s=s||{};
 var now=Number(s.now)||0;
 var lastAuto=Number(s.lastAuto)||0;
 var playingSince=Number(s.playingSince)||0;
 var age=lastAuto?Math.round((now-lastAuto)/1000):null;
 var base={ageSec:age,
  text:!s.playing?"no live run":
   s.suspended?"suspended, another tab owns autosave":
   age==null?"no autosave yet this session":
   "autosave "+age+"s ago"};
 if(!s.playing||s.suspended||s.hidden)
  return Object.assign(base,{due:false});
 if(now-playingSince<75000)
  return Object.assign(base,{due:false});
 if(lastAuto&&now-lastAuto<75000)
  return Object.assign(base,{due:false});
 if(Number(s.nextAttemptAt)&&now<Number(s.nextAttemptAt))
  return Object.assign(base,{due:false});
 return Object.assign(base,{due:true,
  reason:lastAuto?"stalled "+age+"s":
   "no autosave in first 75s"});
}
function liveWatchdog(){
 var st=null;
 try{st=window.DF42?DF42.state():null}catch(e){}
 return watchdogVerdict({
  now:Date.now(),
  lastAuto:st?st.lastAuto:0,
  playingSince:S.playingSince,
  playing:!!(window.G&&G.playing),
  suspended:!!(st&&st.suspended),
  hidden:document.hidden,
  nextAttemptAt:S.nextWatchdogAt});
}
function watchdogTick(){
 var playing=!!(window.G&&G.playing);
 if(playing&&!S.wasPlaying)S.playingSince=Date.now();
 if(!playing)S.playingSince=0;
 S.wasPlaying=playing;
 var v=liveWatchdog();
 if(!v.due||!window.DF42||!DF42.autosave)return;
 S.lastWatchdogAt=Date.now();
 var ok=false;
 try{ok=!!DF42.autosave("watchdog")}catch(e){}
 if(ok){
  S.watchdogRecoveries++;
  S.nextWatchdogAt=Date.now()+60000;
  toast("<b>Autosave recovered.</b> "+
   "The watchdog saved the run.",4600);
 }else{
  S.watchdogFails++;
  S.nextWatchdogAt=Date.now()+300000;
 }
 storePrefs();
 refreshSections();
}

/* ===== frame pacing ledger + steady laptop ===== */
function pacingStats(samples){
 var clean=(samples||[]).filter(function(v){
  return typeof v==="number"&&isFinite(v)&&
   v>=4&&v<200}).slice().sort(function(a,b){
   return a-b});
 if(clean.length<60)
  return {ready:false,samples:clean.length,
   text:"warming up ("+clean.length+
    "/60 frames timed)"};
 function pct(q){
  return clean[Math.min(clean.length-1,
   Math.floor(q*clean.length))];
 }
 var median=Math.round(pct(.5)*10)/10;
 var p95=Math.round(pct(.95)*10)/10;
 var jank=clean.filter(function(v){return v>25}).length;
 var jankPct=Math.round(jank/clean.length*1000)/10;
 var verdict=p95<=19?"steady at this quality":
  p95<=26?"playable; steady preset may smooth it":
  "strained; steady preset advised";
 return {ready:true,samples:clean.length,
  median:median,p95:p95,jankPct:jankPct,
  text:verdict};
}
function pacingText(){
 var v=pacingStats(S.frames);
 if(!v.ready)return v.text;
 return "median "+v.median+"ms, p95 "+v.p95+
  "ms, jank "+v.jankPct+"% over "+
  v.samples+" frames: "+v.text;
}
function suggestedScale(current,p95){
 var cur=clamp(Number(current)||1,.5,3.6);
 var factor=p95>30?1.35:p95>24?1.2:p95>19?1.1:1;
 return Math.round(clamp(cur*factor,.75,2.4)*100)/100;
}
function engineNow(){
 try{return window.scene?scene.getEngine():null}
 catch(e){return null}
}
function applySteady(){
 var eng=engineNow();
 var stats=pacingStats(S.frames);
 if(window.DF53&&DF53.laptopBalanced)
  DF53.laptopBalanced();
 if(eng&&eng.getHardwareScalingLevel){
  var cur=eng.getHardwareScalingLevel();
  if(S.prevScale==null)S.prevScale=cur;
  var target=stats.ready?
   Math.max(cur,suggestedScale(cur,stats.p95)):cur;
  eng.setHardwareScalingLevel(target);
  S.steadyApplied++;storePrefs();
  toast("<b>Steady laptop applied.</b> "+
   "Render scale "+target.toFixed(2)+
   (stats.ready?" from p95 "+stats.p95+"ms":
    ", pacing still warming up")+".",5600);
 }else{
  toast("<b>Steady laptop:</b> balanced preset on; "+
   "render scale unavailable.",4600);
 }
 playSample("ui-click1",.3);
 refreshSections();
}
function restoreScale(){
 var eng=engineNow();
 if(eng&&S.prevScale!=null){
  eng.setHardwareScalingLevel(S.prevScale);
  toast("<b>Render scale restored</b> to "+
   S.prevScale.toFixed(2)+".",4200);
  S.prevScale=null;
 }else toast("<b>No steady scale to restore.</b>",3800);
 playSample("ui-click1",.3);
 refreshSections();
}
function copyReport(){
 var text="Dead Frequency round 66 report\n"+
  "First watch: "+liveWatch().text+
  (S.watchDone?" (done)":"")+"\n"+
  "Save freshness: "+liveWatchdog().text+
  "; watchdog recoveries "+S.watchdogRecoveries+
  ", failures "+S.watchdogFails+"\n"+
  "Frame pacing: "+pacingText()+"\n"+
  "Quality "+(window.G?G.quality:"?")+
  "; steady preset applied "+S.steadyApplied+
  " time(s)";
 return copyText(text).then(function(ok){
  if(ok){
   toast("<b>Round 66 report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}
function refreshSections(){
 try{if(window.DF66&&DF66.refreshSections)
  DF66.refreshSections()}catch(e){}
}
window.DF66A={watchOrder:watchOrder,liveWatch:liveWatch,
 watchdogVerdict:watchdogVerdict,
 liveWatchdog:liveWatchdog,
 pacingStats:pacingStats,pacingText:pacingText,
 suggestedScale:suggestedScale,
 applySteady:applySteady,restoreScale:restoreScale,
 copyReport:copyReport,css:css,
 tick:function(){watchTick();watchdogTick()},
 recordFrame:function(now){
  if(S.lastFrameAt&&window.G&&G.playing){
   var d=now-S.lastFrameAt;
   if(d>=4&&d<200){
    S.frames.push(Math.round(d*10)/10);
    if(S.frames.length>360)S.frames.shift();
   }
  }
  S.lastFrameAt=now;
 },
 setPrefs:function(p){
  if(!p)return;
  ["watch","sounds","lamp","brace","armourOn",
   "watchDone"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["watchAutosaves","watchdogRecoveries",
   "watchdogFails","steadyApplied"].forEach(
   function(k){
    if(typeof p[k]==="number"&&isFinite(p[k]))
     S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(typeof p.travelled==="number"){
   S.travelled=Math.max(0,p.travelled);
   S.watchSeen=false;S.lastPos=null;
  }
  storePrefs();
 },
 state:function(){
  var w=liveWatch();
  return {watch:S.watch,sounds:S.sounds,lamp:S.lamp,
   brace:S.brace,armourOn:S.armourOn,
   watchDone:S.watchDone,watchText:w.text,
   watchStep:w.step,
   travelled:Math.round(S.travelled*10)/10,
   watchAutosaves:S.watchAutosaves,
   freshness:liveWatchdog().text,
   watchdogRecoveries:S.watchdogRecoveries,
   watchdogFails:S.watchdogFails,
   pacing:pacingText(),
   steadyApplied:S.steadyApplied,
   prevScale:S.prevScale,errors:S.errors};
 }};
})();
;
/* Round 66 continued: infirmary, ferry, armour, brace.
   Same closure is not shared across script blocks, so this
   block carries its own helpers and publishes DF66B; the
   final block wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,lamp:true,
 brace:true,armourOn:true,
 infirmary:null,infirmaryParts:0,infirmaryStages:{},
 infirmaryChapter:-1,cots:[],cotsOn:-1,
 bottles:[],bottlesOn:-1,jugs:[],jugsOn:-1,
 infirmaryLampMat:null,
 ferry:null,ferryParts:0,ferryLampMat:null,
 ferryBoat:null,ferryBaseY:0,
 armour:null,armourParts:0,platePairs:[],
 platesOn:-1,lastBraceHTML:"",
 lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r66")||"null");
 if(p)["sounds","lamp","brace","armourOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});
}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function extrasOff(){
 try{return !!(window.DF54&&DF54.state().extrasOff)}
 catch(e){return false}
}
function resNow(k){
 var r=window.G&&G.res?G.res:window.RS;
 return r?Math.max(0,Number(r[k])||0):0;
}
function isDark(){
 return !!(window.G&&(G.phase==="dusk"||
  G.phase==="night"));
}
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;
  m.backFaceCulling=false}
 return m;
}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r66bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r66cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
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
function finish(g){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
}
function countVisible(g){
 return g.getChildMeshes().filter(function(m){
  return m.isEnabled()}).length;
}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;
}

/* ===== field infirmary: grows by chapter, stock visible ===== */
function cotsFor(chapter){
 return clamp(Math.round(Number(chapter)||1),1,4);
}
function bottlesFor(meds){
 return clamp(Math.floor(Number(meds)||0),0,10);
}
function jugsFor(water){
 return clamp(Math.floor((Number(water)||0)/2),0,6);
}
function buildInfirmary(){
 if(S.infirmary||!window.scene)return;
 var g=new BABYLON.TransformNode("r66infirmary",scene);
 var wood=mat("r66i_wood","#7a5c3a"),
  darkWood=mat("r66i_dwood","#54402a"),
  steel=mat("r66i_steel","#454e4a"),
  iron=mat("r66i_iron","#2e3436"),
  olive=mat("r66i_olive","#596348"),
  cream=mat("r66i_cream","#ddd6c2"),
  sheetM=mat("r66i_sheet","#cfc9b4"),
  red=mat("r66i_red","#94452e"),
  amber=mat("r66i_amber","#d58b45"),
  glassM=mat("r66i_glass","#789eae"),
  waterM=mat("r66i_water","#46666e");
 bx(g,0,.07,0,10.4,.14,8.2,
  mat("r66i_gravel","#6e6a5e"));
 /* chapter 1: triage table, shelf, first cot */
 bx(g,-3.2,.55,2.2,3.2,.16,1.25,wood);
 [[-4.6,1.75],[-1.8,1.75],[-4.6,2.65],[-1.8,2.65]]
  .forEach(function(p){
   bx(g,p[0],.27,p[1],.16,.54,.16,darkWood)});
 bx(g,-3.9,.82,2.2,.9,.4,.7,red);
 bx(g,-2.6,.76,2.2,.75,.26,.6,cream);
 segment(g,[-3.5,.95,1.9],[-2.9,.85,2.4],.05,iron);
 /* medicine shelf: ten bottles track meds */
 [[-4.4,-3.1],[.2,-3.1]].forEach(function(p){
  bx(g,p[0],1.0,p[1],.16,2.0,.16,steel)});
 [.45,1.15,1.85].forEach(function(y){
  bx(g,-2.1,y,-3.1,5.0,.12,.95,darkWood)});
 S.bottles=[];
 for(var bi=0;bi<10;bi++){
  var bottle=stageNode(g,"r66bottle");
  bottle.position.set(-4.0+(bi%5)*.95,
   bi<5?.51:1.21,-3.1);
  cy(bottle,0,.24,0,.34,.48,
   bi%3===0?amber:glassM,10);
  cy(bottle,0,.54,0,.16,.14,iron,8);
  bx(bottle,0,.24,.19,.24,.26,.04,cream);
  S.bottles.push(bottle);
 }
 /* four cots along the east side, count tracks chapter */
 S.cots=[];
 for(var ci=0;ci<4;ci++){
  var cot=stageNode(g,"r66cot");
  cot.position.set(3.4,0,-2.7+ci*1.85);
  bx(cot,0,.52,0,2.5,.16,1.05,sheetM);
  bx(cot,-1.0,.66,0,.55,.14,.8,cream);
  bx(cot,.45,.62,0,1.3,.1,1.08,ci%2?olive:red);
  [[-1.15,-.42],[1.15,-.42],[-1.15,.42],[1.15,.42]]
   .forEach(function(p){
    bx(cot,p[0],.25,p[1],.12,.5,.12,steel)});
  S.cots.push(cot);
 }
 /* six water jugs along the south edge, track water */
 S.jugs=[];
 for(var ji=0;ji<6;ji++){
  var jug=stageNode(g,"r66jug");
  jug.position.set(-4.2+ji*1.05,0,3.55);
  cy(jug,0,.42,0,.62,.84,waterM,12);
  cy(jug,0,.92,0,.3,.18,steel,10);
  segment(jug,[.3,.72,0],[.42,.4,0],.06,steel);
  S.jugs.push(jug);
 }
 cy(g,4.5,.55,3.2,1.0,1.1,steel,12);
 bx(g,1.4,.5,3.3,1.25,1.0,1.25,wood,.3);
 /* chapter 2: privacy screens and wash stand */
 var st2=stageNode(g,"r66infirmary_ch2");
 for(var si=0;si<3;si++){
  var screen=bx(st2,1.55,.95,-2.7+si*1.85,
   .08,1.7,1.65,cream);
  bx(st2,1.55,1.86,-2.7+si*1.85,.12,.12,1.75,wood);
  bx(st2,1.55,.14,-2.7+si*1.85,.3,.1,1.75,darkWood);
 }
 bx(st2,-.6,.75,2.3,1.5,.14,.9,steel);
 cy(st2,-.6,1.0,2.3,.72,.34,cream,14);
 segment(st2,[-.6,.2,2.3],[-.6,.75,2.3],.09,iron);
 bx(st2,-4.5,1.5,-.4,.7,2.2,1.8,olive);
 S.infirmaryStages[2]=st2;
 /* chapter 3: sterilizer cabinet and IV stands */
 var st3=stageNode(g,"r66infirmary_ch3");
 bx(st3,1.2,1.05,-3.2,1.8,2.1,1.0,steel);
 bx(st3,1.2,2.2,-3.2,1.95,.18,1.1,iron);
 var port=cy(st3,1.2,1.45,-2.66,.78,.1,iron,16);
 port.rotation.x=Math.PI/2;
 var portIn=cy(st3,1.2,1.45,-2.6,.58,.08,glassM,16);
 portIn.rotation.x=Math.PI/2;
 [-.25,1.2,2.65].forEach(function(x){
  var gauge=cy(st3,x,1.95,-2.68,.3,.07,cream,12);
  gauge.rotation.x=Math.PI/2;
 });
 for(var iv=0;iv<3;iv++){
  var ivx=2.0,ivz=-2.7+iv*1.85;
  cy(st3,ivx,.06,ivz,.55,.12,iron,12);
  cy(st3,ivx,1.05,ivz,.07,2.0,steel,8);
  segment(st3,[ivx,2.02,ivz],[ivx+.55,2.02,ivz],
   .05,steel);
  bx(st3,ivx+.55,1.72,ivz,.24,.5,.12,glassM);
  segment(st3,[ivx+.55,1.47,ivz],[ivx+.9,.8,ivz],
   .025,cream);
 }
 S.infirmaryStages[3]=st3;
 /* chapter 4: canopy over the cots, supply crates */
 var st4=stageNode(g,"r66infirmary_ch4");
 [[1.7,-3.9],[5.0,-3.9],[1.7,3.9],[5.0,3.9]]
  .forEach(function(p){
   bx(st4,p[0],1.65,p[1],.17,3.3,.17,darkWood)});
 var canopy=bx(st4,3.35,3.42,0,3.9,.1,8.5,olive);
 canopy.rotation.z=.1;
 var canopy2=bx(st4,3.35,3.34,0,4.05,.06,8.65,iron);
 canopy2.rotation.z=.1;
 [[-4.3,.9],[-3.1,.9],[-3.7,2.0]].forEach(
  function(p,i){
   bx(st4,p[0],.55,p[1],1.05,1.1,1.05,
    i%2?wood:cream,i*.4);
  });
 segment(st4,[1.7,3.2,3.9],[.4,.4,3.4],.04,iron);
 segment(st4,[5.0,3.2,-3.9],[5.2,.4,-4.2],.04,iron);
 S.infirmaryStages[4]=st4;
 /* chapter 5: cross banner and lanterns */
 var st5=stageNode(g,"r66infirmary_ch5");
 bx(st5,-4.7,2.1,3.4,.16,4.2,.16,darkWood);
 bx(st5,4.7,2.1,3.4,.16,4.2,.16,darkWood);
 bx(st5,0,3.8,3.4,6.4,.95,.07,cream);
 bx(st5,0,3.8,3.46,.34,.78,.05,red);
 bx(st5,0,3.8,3.46,.95,.34,.05,red);
 bx(st5,-2.5,3.8,3.46,1.5,.95,.04,olive);
 bx(st5,2.5,3.8,3.46,1.5,.95,.04,olive);
 S.infirmaryLampMat=mat("r66i_lamp","#f2d49a","#000000");
 [-3.9,3.9].forEach(function(x){
  segment(st5,[x,4.15,3.4],[x,3.5,3.4],.04,iron);
  bx(st5,x,3.28,3.4,.32,.44,.32,S.infirmaryLampMat);
  bx(st5,x,3.56,3.4,.4,.08,.4,iron);
 });
 S.infirmaryStages[5]=st5;
 g.position.set(27,0,-21);
 g.rotation.y=-.3;
 finish(g);
 S.infirmary=g;
 refreshInfirmary();
}
function refreshInfirmary(forceMeds,forceWater,forceChapter){
 if(!S.infirmary)return {parts:0,cots:0,bottles:0,jugs:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var meds=forceMeds!=null?forceMeds:resNow("meds");
 var water=forceWater!=null?forceWater:resNow("water");
 [2,3,4,5].forEach(function(n){
  if(S.infirmaryStages[n])
   S.infirmaryStages[n].setEnabled(chapter>=n);
 });
 var cots=cotsFor(chapter),bottles=bottlesFor(meds),
  jugs=jugsFor(water);
 S.cots.forEach(function(c,i){c.setEnabled(i<cots)});
 S.bottles.forEach(function(b,i){
  b.setEnabled(i<bottles)});
 S.jugs.forEach(function(j,i){j.setEnabled(i<jugs)});
 S.infirmaryChapter=chapter;S.cotsOn=cots;
 S.bottlesOn=bottles;S.jugsOn=jugs;
 S.infirmaryParts=countVisible(S.infirmary);
 return {parts:S.infirmaryParts,cots:cots,
  bottles:bottles,jugs:jugs,chapter:chapter};
}
function infirmaryTick(now){
 if(S.infirmaryLampMat)
  S.infirmaryLampMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.infirmaryChapter>=5)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.ferryLampMat)
  S.ferryLampMat.emissiveColor=
   (S.lamp&&isDark()&&!extrasOff())?
   new BABYLON.Color3(.9,.6,.26):
   new BABYLON.Color3(0,0,0);
 if(S.ferryBoat&&!extrasOff()&&!reducedMotion()){
  S.ferryBoat.position.y=S.ferryBaseY+
   Math.sin(now/2600)*.22;
  S.ferryBoat.rotation.z=Math.sin(now/3400)*.012;
 }
}
function infirmarySoundTick(){
 if(!S.sounds||!window.G||!G.playing||!window.PL)
  return;
 if(G.phase==="night")return;
 if(Date.now()-S.lastSoundAt<80000)return;
 if(Math.random()>.015)return;
 if(Math.hypot(PL.x-27,PL.z+21)>=14)return;
 S.lastSoundAt=Date.now();
 playSample(Math.random()<.5?
  "paper"+(1+Math.floor(Math.random()*2)):"creak",
  .12);
}

/* ===== ferry terminal: west horizon ===== */
function buildFerry(){
 if(S.ferry||!window.scene)return;
 var g=new BABYLON.TransformNode("r66ferry",scene);
 var stone=mat("r66f_stone","#6b6e66"),
  pale=mat("r66f_pale","#9a9c90"),
  darkStone=mat("r66f_dstone","#4c4f4a"),
  wood=mat("r66f_wood","#7a5c3a"),
  darkWood=mat("r66f_dwood","#54402a"),
  steel=mat("r66f_steel","#454e4a"),
  dark=mat("r66f_dark","#23282a"),
  rust=mat("r66f_rust","#7a4a34"),
  red=mat("r66f_red","#94452e"),
  cream=mat("r66f_cream","#ddd6c2"),
  olive=mat("r66f_olive","#596348"),
  water=mat("r66f_water","#46666e");
 [[0,0,86,3.0],[24,15,38,2.2],[-24,13,40,2.4],
  [17,-18,32,2.0],[-18,-19,34,2.2]].forEach(
  function(r,i){
   var m=bx(g,r[0],r[3]/2-.7,r[1],r[2],r[3],
    r[2]*.7,stone,i*.3);
   m.rotation.z=(i%3-1)*.03;
  });
 bx(g,0,.1,8,66,.2,42,
  mat("r66f_gravel","#6e6a5e"));
 bx(g,0,.32,34,74,.64,24,water);
 /* quay and bollards */
 bx(g,0,1.0,21,58,2.0,5.5,darkStone);
 for(var bo=0;bo<8;bo++){
  cy(g,-25+bo*7.2,2.35,22.6,.55,.75,dark,10);
 }
 /* terminal hall with arched front */
 bx(g,-8,4.4,-8,34,8.8,15,cream);
 bx(g,-8,9.4,-8,36,1.2,17,rust);
 bx(g,-8,10.3,-8,30,.8,13,darkStone);
 for(var wi=0;wi<6;wi++){
  bx(g,-21.5+wi*5.4,5.4,-.3,3.1,4.6,.2,dark);
  bx(g,-21.5+wi*5.4,8.0,-.3,3.5,.45,.22,pale);
 }
 bx(g,-8,2.4,-.3,5.0,4.8,.24,steel);
 bx(g,-8,7.6,-.35,12,1.3,.18,red);
 bx(g,-8,7.6,-.48,9.5,.75,.1,cream);
 /* clock tower */
 bx(g,14,8.5,-8,6.5,17,6.5,pale);
 bx(g,14,17.6,-8,7.6,1.2,7.6,rust);
 var spire=cy(g,14,20.6,-8,5.6,5.2,darkStone,4,.4);
 spire.rotation.y=Math.PI/4;
 var clock=cy(g,14,14.2,-4.62,3.6,.24,cream,20);
 clock.rotation.x=Math.PI/2;
 segment(g,[14,14.2,-4.45],[14,15.5,-4.45],.14,dark);
 segment(g,[14,14.2,-4.45],[15.0,13.7,-4.45],.14,dark);
 for(var tw=0;tw<3;tw++)
  bx(g,14,4.5+tw*3.4,-4.68,1.5,2.0,.16,dark);
 /* gangway down to the ferry */
 var gang=bx(g,4,3.4,25.5,3.2,.35,13,wood);
 gang.rotation.x=.24;
 [-1.45,1.45].forEach(function(x){
  segment(g,[4+x,5.2,19.5],[4+x,2.6,31.5],.1,steel);
  segment(g,[4+x,4.4,19.5],[4+x,1.9,31.5],.07,steel);
 });
 [[2.6,22],[5.4,22],[2.6,29],[5.4,29]].forEach(
  function(p){
   cy(g,p[0],1.6,p[1],.34,3.2,darkWood,10)});
 /* moored ferry: hull, decks, funnel, masts */
 var boat=stageNode(g,"r66boat");
 boat.position.set(4,0,40);
 bx(boat,0,1.7,0,34,3.4,9.5,darkStone);
 var bow=bx(boat,19.5,1.7,0,7,3.2,6.4,darkStone,.62);
 bow.rotation.z=0;
 var stern=bx(boat,-18.6,1.7,0,5.5,3.2,7.6,darkStone,-.5);
 bx(boat,0,3.55,0,35,.35,10.1,red);
 bx(boat,-1,5.3,0,26,3.2,8.2,cream);
 for(var pw=0;pw<8;pw++)
  bx(boat,-11.5+pw*3.1,5.6,4.18,1.7,1.5,.16,dark);
 bx(boat,-2,8.0,0,17,2.4,6.6,pale);
 for(var bw=0;bw<5;bw++)
  bx(boat,-8.5+bw*3.3,8.25,3.38,2.1,1.25,.16,dark);
 bx(boat,-2,9.45,0,18,.35,7.4,rust);
 bx(boat,8.5,7.6,0,5.5,3.4,5.6,steel);
 for(var fw=0;fw<3;fw++)
  bx(boat,11.32,8.1,-1.7+fw*1.7,.16,1.2,1.15,dark);
 var funnel=cy(boat,-9,11.2,0,3.0,5.4,red,16);
 cy(boat,-9,14.05,0,3.15,.5,dark,16);
 cy(boat,13.5,9.5,0,.28,11,steel,8);
 segment(boat,[13.5,14.6,0],[20,4.2,0],.06,dark);
 segment(boat,[13.5,14.6,0],[8.5,9.4,0],.06,dark);
 cy(boat,-16,8.6,0,.26,9,steel,8);
 segment(boat,[-16,12.8,0],[-20,4.2,0],.06,dark);
 [[-13,5.2],[12,5.2]].forEach(function(p){
  var raft=cy(boat,p[0],6.6,p[1],2.4,.7,red,12);
  raft.rotation.x=Math.PI/2;
 });
 segment(boat,[-15,3.8,4.6],[-25,2.3,-17.4],.09,dark);
 segment(boat,[15,3.8,4.6],[21,2.3,-17.4],.09,dark);
 S.ferryBoat=boat;S.ferryBaseY=0;
 /* lamp, sign, crates, fence, waiting shelter */
 S.ferryLampMat=mat("r66f_lamp","#f2d49a","#000000");
 cy(g,-27,3.8,17,.24,7.6,steel,8);
 segment(g,[-27,7.5,17],[-25.6,7.5,17],.12,steel);
 bx(g,-25.4,7.22,17,.58,.42,.58,S.ferryLampMat);
 cy(g,24,5.0,-2,.45,10,steel,10);
 bx(g,24,9.4,-2,7.2,2.1,.3,olive);
 bx(g,24,9.4,-2.2,5.8,1.25,.12,cream);
 bx(g,-26,1.9,4,7.5,3.8,4.6,wood);
 bx(g,-26,4.1,4,8.1,.5,5.2,red);
 bx(g,-26,2.3,6.38,3.6,1.5,.16,dark);
 [[20,10],[22,12],[-19,13]].forEach(function(p,i){
  bx(g,p[0],.9,p[1],1.8,1.8,1.8,i%2?wood:pale,i*.45);
 });
 for(var fp=0;fp<12;fp++)
  bx(g,-27.5+fp*5,.85,14.5,.18,1.7,.18,wood);
 segment(g,[-27.5,1.42,14.5],[27.5,1.42,14.5],.08,wood);
 g.position.set(-140,0,-18);
 g.rotation.y=1.35;
 finish(g);
 S.ferry=g;
 S.ferryParts=g.getChildMeshes().length;
}

/* ===== truck armour kit: plates shed with hull ===== */
function platesFor(hp){
 return clamp(Math.ceil((Number(hp)||0)/25),0,4);
}
function buildArmour(){
 if(S.armour||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r66armour",scene);
 g.parent=truck;
 var steel=mat("r66a_steel","#454e4a"),
  iron=mat("r66a_iron","#2e3436"),
  olive=mat("r66a_olive","#596348"),
  rust=mat("r66a_rust","#7a4a34"),
  cream=mat("r66a_cream","#ddd6c2");
 /* bull bar and winch at the front */
 [-.78,.78].forEach(function(x){
  segment(g,[x,.35,2.45],[x,1.25,2.85],.13,steel);
 });
 segment(g,[-.78,1.25,2.85],[.78,1.25,2.85],.13,steel);
 segment(g,[-.78,.72,2.68],[.78,.72,2.68],.11,steel);
 bx(g,0,.55,2.62,.95,.42,.4,iron);
 var drum=cy(g,0,.55,2.86,.34,.7,rust,12);
 drum.rotation.z=Math.PI/2;
 segment(g,[0,.5,2.95],[.35,.28,3.45],.045,steel);
 bx(g,.38,.26,3.5,.2,.14,.24,iron);
 /* snorkel up the right pillar */
 segment(g,[1.02,.9,1.55],[1.08,2.25,1.15],.13,iron);
 bx(g,1.1,2.36,1.08,.34,.2,.42,olive);
 /* roof rails */
 [-.82,.82].forEach(function(x){
  segment(g,[x,2.28,-.7],[x,2.28,1.25],.07,steel);
  [-.6,.3,1.15].forEach(function(z){
   bx(g,x,2.16,z,.09,.24,.09,iron)});
 });
 segment(g,[-.82,2.28,.3],[.82,2.28,.3],.06,steel);
 /* four side plate pairs: count tracks hull quarters */
 S.platePairs=[];
 for(var i=0;i<4;i++){
  var pair=stageNode(g,"r66plates");
  var z=1.35-i*.92;
  [-1.04,1.04].forEach(function(x){
   bx(pair,x,.98,z,.1,.78,.84,i%2?olive:steel);
   bx(pair,x,1.32,z,.13,.1,.88,iron);
   [[-.3,-.28],[.3,-.28],[-.3,.28],[.3,.28]]
    .forEach(function(o){
     var bolt=cy(pair,x+(x<0?-.07:.07),
      .98+o[1],z+o[0],.09,.06,cream,8);
     bolt.rotation.z=Math.PI/2;
    });
  });
  S.platePairs.push(pair);
 }
 /* rear step and tow eyes */
 bx(g,0,.34,-2.78,1.5,.1,.42,steel);
 [-.55,.55].forEach(function(x){
  var eye=cy(g,x,.52,-2.82,.26,.08,rust,12);
  eye.rotation.x=Math.PI/2;
 });
 finish(g);
 S.armour=g;
 S.armourParts=g.getChildMeshes().length;
 refreshArmour();
}
function refreshArmour(forceHp){
 if(!S.armour)return {parts:0,plates:0};
 var hp=forceHp;
 if(hp==null){
  try{
   var v=window.DF30&&DF30.state().vehicle;
   if(v)hp=v.hp;
  }catch(e){}
 }
 var plates=platesFor(hp==null?100:hp);
 S.platePairs.forEach(function(pair,i){
  pair.setEnabled(i<plates)});
 S.platesOn=plates;
 S.armour.setEnabled(S.armourOn);
 return {parts:S.armourParts,plates:plates,
  hp:hp==null?null:Math.round(hp)};
}

/* ===== brace warning while placing ===== */
function braceReadout(placing,structures){
 if(!placing)return null;
 var x=Number(placing.x)||0,z=Number(placing.z)||0;
 var weakest=null,nearest=null;
 (structures||[]).forEach(function(st){
  if(!st||st.dead)return;
  var d=Math.hypot(x-st.x,z-st.z);
  var pct=st.maxhp?clamp(st.hp/st.maxhp*100,0,100):100;
  if(!nearest||d<nearest.dist)
   nearest={dist:d,type:String(st.type||"structure"),
    pct:Math.round(pct)};
  if(d<=14&&(!weakest||pct<weakest.pct))
   weakest={dist:d,type:String(st.type||"structure"),
    pct:Math.round(pct)};
 });
 var warn=!!(weakest&&weakest.pct<60);
 return {warn:warn,
  weakestType:weakest?weakest.type:null,
  weakestPct:weakest?weakest.pct:null,
  weakestDist:weakest?
   Math.round(weakest.dist*10)/10:null,
  nearestType:nearest?nearest.type:null,
  nearestPct:nearest?nearest.pct:null,
  text:warn?"Brace warning: "+weakest.type+" at "+
   weakest.pct+"% within "+
   (Math.round(weakest.dist*10)/10)+
   "m, repair before dark":
   "No weak structure near the ghost"};
}
function braceEl(){
 var el=document.getElementById("r66brace");
 if(!el){
  el=document.createElement("div");
  el.id="r66brace";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(244px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(188,81,70,.55);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function braceTick(){
 var el=braceEl();
 var placing=null,structures=[];
 try{placing=typeof ad!=="undefined"?ad:null}catch(e){}
 try{structures=typeof structs!=="undefined"?structs:[]}
 catch(e){}
 var on=S.brace&&placing&&window.G&&G.playing&&
  !G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=braceReadout(placing,structures);
 if(!r||!r.warn){el.style.opacity="0";return}
 var html="<b style='color:#bc5146'>Brace</b> "+
  "&middot; "+esc(r.weakestType)+" at "+
  r.weakestPct+"% &middot; "+r.weakestDist+
  "m &middot; repair before dark";
 if(html!==S.lastBraceHTML){
  el.innerHTML=html;S.lastBraceHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  infirmaryTick(now||performance.now());
  if(S.frame%3===0)braceTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF65&&
      DF65.state().ready))
  return;
 S.ready=true;
 buildInfirmary();buildFerry();buildArmour();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.infirmary)buildInfirmary();
   if(!S.ferry)buildFerry();
   if(!S.armour)buildArmour();
   refreshInfirmary();refreshArmour();
   infirmarySoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF66B={
 refreshInfirmary:refreshInfirmary,
 cotsFor:cotsFor,bottlesFor:bottlesFor,
 jugsFor:jugsFor,refreshArmour:refreshArmour,
 platesFor:platesFor,braceReadout:braceReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","lamp","brace","armourOn"].forEach(
   function(k){if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshArmour();
 },
 state:function(){
  return {ready:S.ready,
   infirmary:!!S.infirmary,
   infirmaryParts:S.infirmaryParts,
   infirmaryChapter:S.infirmaryChapter,
   cotsOn:S.cotsOn,bottlesOn:S.bottlesOn,
   jugsOn:S.jugsOn,
   ferry:!!S.ferry,ferryParts:S.ferryParts,
   armour:!!S.armour,armourParts:S.armourParts,
   platesOn:S.platesOn,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 66 wiring: panel section, R66 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
function aState(){
 try{return window.DF66A?DF66A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF66B?DF66B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R66 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);
 });
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){
   if(pos<last)ordered=false;
   last=pos;
  }
 });
 var finalOk=false;
 var tail=code.split("~R66~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&
   checksum(parts[0])===parts[1];
 }
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)
  problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,
  finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var a=aState(),b=bState();
 var auditText="not ready";
 try{
  if(window.DF&&DF.exportSave)
   auditText=auditSaveChain(DF.exportSave()).text;
 }catch(e){}
 var watchText=a.watchDone?"complete":
  (a.watchText||"waiting for Day 1");
 return "<div id='"+idPrefix+"66' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIRST WATCH · FIELD INFIRMARY "+
  "· FERRY TERMINAL · ROUND 66</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "First watch "+(a.watch?"ON":"OFF")+" · "+
  esc(watchText)+"<br>"+
  "Autosave watchdog · "+esc(a.freshness||"unknown")+
  ", "+(a.watchdogRecoveries||0)+" recoveries, "+
  (a.watchdogFails||0)+" failures<br>"+
  "Laptop frame pacing · "+esc(a.pacing||"warming up")+
  "<br>"+
  "Field infirmary chapter "+
  Math.max(1,b.infirmaryChapter||1)+"/7 · "+
  Math.max(0,b.cotsOn||0)+"/4 cots, "+
  Math.max(0,b.bottlesOn||0)+"/10 bottles (meds), "+
  Math.max(0,b.jugsOn||0)+"/6 jugs (water)<br>"+
  "Ferry terminal west horizon · "+
  (b.ferryParts||0)+" parts, lamp "+
  (a.lamp?"on":"off")+"<br>"+
  "Truck armour kit · "+(b.armourParts||0)+
  " parts, "+Math.max(0,b.platesOn||0)+
  "/4 plate pairs on the hull<br>"+
  "Brace warning "+(a.brace?"ON":"OFF")+
  " while placing near weak structures<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r66='watch'>Watch "+
  (a.watch?"off":"on")+"</button>"+
  "<button data-r66='replay'>Replay first watch</button>"+
  "<button data-r66='autosave'>Autosave now</button>"+
  "<button data-r66='steady'>Steady laptop</button>"+
  "<button data-r66='restore'>Restore render scale</button>"+
  "<button data-r66='sounds'>Infirmary sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r66='lamp'>Ferry lamp "+
  (a.lamp?"off":"on")+"</button>"+
  "<button data-r66='brace'>Brace warning "+
  (a.brace?"off":"on")+"</button>"+
  "<button data-r66='armourOn'>Truck armour "+
  (a.armourOn?"off":"on")+"</button>"+
  "<button data-r66='copyreport'>Copy round 66 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r66]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r66");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="steady"){
     if(window.DF66A)DF66A.applySteady();
     return;
    }
    if(act==="restore"){
     if(window.DF66A)DF66A.restoreScale();
     return;
    }
    if(act==="copyreport"){
     if(window.DF66A)DF66A.copyReport();
     return;
    }
    if(act==="autosave"){
     var ok=false;
     try{ok=!!(window.DF42&&
      DF42.autosave("manual"))}catch(e){}
     toast(ok?"<b>Autosaved.</b>":
      "<b>Autosave unavailable</b> right now.",4200);
     refreshSections();
     return;
    }
    if(act==="replay"){
     if(window.DF66A)DF66A.setPrefs(
      {watchDone:false,travelled:0,watch:true});
     toast("<b>First watch replaying</b> on Day 1.",
      4200);
     refreshSections();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF66A)DF66A.setPrefs(next);
    if(window.DF66B)DF66B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"66"))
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
   var old=c.querySelector("#"+pair[1]+"66");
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

/* ===== R66 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,watch:!!a.watch,sounds:!!a.sounds,
  lamp:!!a.lamp,brace:!!a.brace,
  armourOn:!!a.armourOn,watchDone:!!a.watchDone,
  watchAutosaves:a.watchAutosaves||0,
  watchdogRecoveries:a.watchdogRecoveries||0,
  watchdogFails:a.watchdogFails||0,
  steadyApplied:a.steadyApplied||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF66A)DF66A.setPrefs(data);
 if(window.DF66B)DF66B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF65&&DF65.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R66~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R66~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);
  if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{
    if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){
    toast("<b>Save repaired.</b><br>Run loaded; the "+
     "Round 66 trailer was corrupt and was skipped.",
     5600);
   }
  }
  refreshSections();
  return ok;
 }
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;
 DF.importSave=wrappedImport;
 S.saveWrapped=true;
}

/* ===== init / proof ===== */
function frameLoop(now){
 requestAnimationFrame(frameLoop);
 if(!S.ready||document.hidden)return;
 try{
  if(window.DF66A)DF66A.recordFrame(now);
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF65&&
      DF65.state().ready&&window.DF66A&&window.DF66B&&
      DF66B.state().ready))
  return;
 S.ready=true;
 if(window.DF66A)DF66A.css();
 watchPanels();
 requestAnimationFrame(frameLoop);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF66A)DF66A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest66/.test(location.search+location.hash))
  setTimeout(proof,3500);
}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{
   var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}
  }catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}
 }
 step("first-watch-order",function(){
  var s0=DF66A.watchOrder({day:1,chapter:1,
   travelled:2,loot:0,built:0,distCore:5,phase:"day"});
  var s1=DF66A.watchOrder({day:1,chapter:1,
   travelled:20,loot:1,built:0,distCore:30,phase:"day"});
  var s2=DF66A.watchOrder({day:1,chapter:1,
   travelled:40,loot:3,built:1,distCore:10,phase:"day"});
  var s3=DF66A.watchOrder({day:1,chapter:1,
   travelled:60,loot:4,built:2,distCore:40,phase:"day"});
  var done=DF66A.watchOrder({day:1,chapter:1,
   travelled:80,loot:5,built:3,distCore:8,phase:"dusk"});
  var past=DF66A.watchOrder({day:3,chapter:2,
   travelled:0,loot:0,built:0,distCore:0,phase:"day"});
  return s0.step===0&&s1.step===1&&s2.step===2&&
   s3.step===3&&done.done&&past.done&&past.past?
   s0.text+" | "+s1.text+" | "+s2.text+" | "+
   s3.text:false;
 });
 step("infirmary-growth",function(){
  var f1=DF66B.refreshInfirmary(0,0,1);
  var f3=DF66B.refreshInfirmary(5,6,3);
  var f6=DF66B.refreshInfirmary(20,30,6);
  DF66B.refreshInfirmary();
  return f1.cots===1&&f1.bottles===0&&f1.jugs===0&&
   f3.cots===3&&f3.bottles===5&&f3.jugs===3&&
   f6.cots===4&&f6.bottles===10&&f6.jugs===6&&
   f6.parts>f3.parts&&f3.parts>f1.parts?
   "cots 1, 3, 4 by chapter; bottles 0, 5, 10 "+
   "with meds; jugs 0, 3, 6 with water; parts "+
   f1.parts+" to "+f3.parts+" to "+f6.parts:false;
 });
 step("ferry-terminal",function(){
  var b=DF66B.state();
  return b.ferry&&b.ferryParts>=75?
   b.ferryParts+" parts west horizon, clock tower, "+
   "gangway, moored ferry, lamp":false;
 });
 step("autosave-watchdog",function(){
  var now=1000000;
  var fresh=DF66A.watchdogVerdict({now:now,
   lastAuto:now-10000,playingSince:now-300000,
   playing:true,suspended:false,hidden:false});
  var stalled=DF66A.watchdogVerdict({now:now,
   lastAuto:now-120000,playingSince:now-300000,
   playing:true,suspended:false,hidden:false});
  var grace=DF66A.watchdogVerdict({now:now,
   lastAuto:0,playingSince:now-20000,
   playing:true,suspended:false,hidden:false});
  var otherTab=DF66A.watchdogVerdict({now:now,
   lastAuto:now-300000,playingSince:now-600000,
   playing:true,suspended:true,hidden:false});
  return !fresh.due&&stalled.due&&!grace.due&&
   !otherTab.due?
   "fresh save left alone; 120s stall due; "+
   "startup grace and other-tab suspension respected; "+
   "live: "+DF66A.liveWatchdog().text:false;
 });
 step("frame-pacing",function(){
  var warm=DF66A.pacingStats([16,17,18]);
  var steady=[],strained=[];
  for(var i=0;i<120;i++){
   steady.push(15+(i%5));
   strained.push(30+(i%9));
  }
  var a=DF66A.pacingStats(steady);
  var b=DF66A.pacingStats(strained);
  return !warm.ready&&a.ready&&a.p95<=19&&
   b.p95>30&&b.jankPct>90&&
   DF66A.suggestedScale(1,b.p95)===1.35&&
   DF66A.suggestedScale(1,a.p95)===1?
   "steady p95 "+a.p95+"ms keeps scale; strained "+
   "p95 "+b.p95+"ms suggests 1.35; live: "+
   DF66A.pacingText():false;
 });
 step("truck-armour",function(){
  var dead=DF66B.refreshArmour(0);
  var half=DF66B.refreshArmour(50);
  var full=DF66B.refreshArmour(100);
  DF66B.refreshArmour();
  var b=DF66B.state();
  return b.armour&&b.armourParts>=40&&
   dead.plates===0&&half.plates===2&&
   full.plates===4?
   b.armourParts+" parts on the truck; plate pairs "+
   "0, 2, 4 at hull 0, 50, 100":false;
 });
 step("brace-warning",function(){
  var weak=DF66B.braceReadout({x:10,z:-3},
   [{type:"wall",x:12,z:-3,hp:30,maxhp:100,dead:false},
    {type:"turret",x:30,z:20,hp:100,maxhp:100,
     dead:false}]);
  var sound=DF66B.braceReadout({x:10,z:-3},
   [{type:"wall",x:12,z:-3,hp:90,maxhp:100,dead:false}]);
  return weak.warn&&weak.weakestType==="wall"&&
   weak.weakestPct===30&&!sound.warn?
   weak.text:false;
 });
 step("export-chain-r66",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R66 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r66proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 66 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 66\n"+
  JSON.stringify(DF66.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF66={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   watch:a.watch,watchDone:a.watchDone,
   watchText:a.watchText,travelled:a.travelled,
   freshness:a.freshness,
   watchdogRecoveries:a.watchdogRecoveries,
   watchdogFails:a.watchdogFails,
   pacing:a.pacing,steadyApplied:a.steadyApplied,
   infirmary:b.infirmary,
   infirmaryParts:b.infirmaryParts,
   infirmaryChapter:b.infirmaryChapter,
   cotsOn:b.cotsOn,bottlesOn:b.bottlesOn,
   jugsOn:b.jugsOn,
   ferry:b.ferry,ferryParts:b.ferryParts,
   armour:b.armour,armourParts:b.armourParts,
   platesOn:b.platesOn,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
