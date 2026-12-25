/* Dead Frequency round layers chunk 13/15 (extracted R109, deferred; order preserved). */
/* Round 96 continued: distillery yard, airfield,
   truck cargo kit, sandbag whisper. DF96B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 sand:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,drums:[],drumsOn:-1,
 signMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastSandHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r96")||"null");
 if(p)["sounds","beacon","sand","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r96bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r96cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r96moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function drumStack(parent,x,z,olive,rust,amber,iron,seed){
 var n=stageNode(parent,"r96drums");
 n.position.set(x,0,z);n.rotation.y=seed*.05;
 bx(n,0,.1,0,2,.2,1.4,iron);
 [[-.5,-.32],[.5,-.32],[-.5,.32],[.5,.32]]
  .forEach(function(o,i){
   cy(n,o[0],.72,o[1],.62,1.05,
    i%3===0?rust:i%3===1?olive:amber,12);
   cy(n,o[0],1.28,o[1],.66,.08,iron,12);});
 cy(n,0,1.85,0,.62,1.05,seed%2?amber:olive,12);
 cy(n,0,2.41,0,.66,.08,iron,12);
 return n;}
function drumsFor(fuel){var n=Number(fuel)||0;
 return n>=90?12:n>=75?11:n>=62?10:n>=50?9:
  n>=41?8:n>=33?7:n>=26?6:n>=20?5:n>=14?4:
  n>=9?3:n>=5?2:n>0?1:0;}
function potStill(parent,x,z,scale,copper,iron,steel,
 brick){
 var n=stageNode(parent,"r96still");
 n.position.set(x,0,z);n.scaling.setAll(scale);
 /* brick furnace, copper pot, onion head, swan neck */
 bx(n,0,.55,0,2.3,1.1,2.3,brick);
 bx(n,0,.45,1.18,.8,.6,.08,iron);
 cy(n,0,1.75,0,2.1,1.3,copper,16,1.7);
 cy(n,0,2.62,0,1.15,.55,copper,14,1.45);
 cy(n,0,3.2,0,.72,.7,copper,12,.5);
 segment(n,[0,3.55,0],[1.5,3.9,0],.16,copper);
 segment(n,[1.5,3.9,0],[2.15,2.9,0],.14,copper);
 /* condenser tub with coil */
 cy(n,2.15,1.15,0,1.25,2.3,steel,14);
 cy(n,2.15,2.36,0,1.32,.12,iron,14);
 segment(n,[2.15,2.2,0],[2.15,.55,.55],.07,copper);
 bx(n,2.15,.28,.95,.55,.55,.55,iron);
 cy(n,-1.5,1.4,0,.28,2.8,iron,10);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r96yard",scene);
 var wood=mat("r96y_wood","#7a5c3a"),
  darkWood=mat("r96y_dwood","#54402a"),
  steel=mat("r96y_steel","#6a7370"),
  iron=mat("r96y_iron","#2e3436"),
  olive=mat("r96y_olive","#596348"),
  sage=mat("r96y_sage","#8da77c"),
  cream=mat("r96y_cream","#e3dcc4"),
  amber=mat("r96y_amber","#d58b45"),
  copper=mat("r96y_copper","#a86438"),
  rust=mat("r96y_rust","#9a4a32"),
  brick=mat("r96y_brick","#7d4636"),
  canvas=mat("r96y_canvas","#8a7f63"),
  gravel=mat("r96y_gravel","#6b6a60");
 S.glowMat=mat("r96y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,18,.14,13,gravel);
 /* still house: brick walls, open front, pitched roof */
 bx(g,0,2.7,-5.6,11,5.4,.3,brick);
 [-5.4,5.4].forEach(function(x){
  bx(g,x,2.7,-2.6,.3,5.4,6.2,brick);});
 var roofL=bx(g,-2.85,6.25,-2.6,6.1,.18,7.2,iron);
 roofL.rotation.z=.34;
 var roofR=bx(g,2.85,6.25,-2.6,6.1,.18,7.2,iron);
 roofR.rotation.z=-.34;
 bx(g,0,7.25,-2.6,.5,.3,7.2,rust);
 bx(g,0,5.5,.4,11.2,.5,.3,darkWood);
 [-5.4,-2.7,0,2.7,5.4].forEach(function(x){
  bx(g,x,2.75,.4,.28,5.5,.28,darkWood);});
 [-3.4,3.4].forEach(function(x){
  bx(g,x,3.8,-5.42,1.5,1.3,.1,S.glowMat);
  bx(g,x,3.8,-5.36,.09,1.3,.06,iron);});
 bx(g,0,4.95,-5.42,4.6,.55,.1,copper);
 potStill(g,-1.6,-2.6,1,copper,iron,steel,brick);
 /* mash tuns, grain sacks, barrel rows */
 [[-7.4,-3.6],[-7.4,-.8]].forEach(function(p,i){
  cy(g,p[0],1.05,p[1],2.1,2.1,i?wood:darkWood,14);
  cy(g,p[0],2.18,p[1],2.2,.16,iron,14);
  cy(g,p[0],2.3,p[1],1.7,.1,amber,14);});
 [[7.3,-4.2],[7.3,-2.4],[7.3,-.6]].forEach(
  function(p,i){
   cy(g,p[0],.62,p[1],1.05,1.24,i%2?wood:darkWood,12);
   cy(g,p[0],1.28,p[1],1.1,.1,iron,12);
   cy(g,p[0],.62,p[1],1.12,.14,iron,12);});
 [[-7.6,2.2],[-6.6,2.6],[7.6,1.8]].forEach(
  function(p,i){
   bx(g,p[0],.45,p[1],.95,.9,.7,canvas,i*.2);
   bx(g,p[0],1.05,p[1],.8,.35,.6,canvas,-i*.15);});
 bx(g,4.9,.95,-4.9,2.6,.16,1.1,wood);
 [-1,.9].forEach(function(o){
  bx(g,4.9+o,.48,-4.9,.16,.95,.95,darkWood);});
 cy(g,4.3,1.35,-4.9,.42,.65,copper,10);
 cy(g,5.4,1.3,-4.9,.36,.55,amber,10);
 S.drums=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.drums.push(drumStack(g,-6.6+col*2.65,
   3.4+row*2.2,olive,rust,amber,iron,bi));}
 /* ch2: second still, pipe run, cooling tank, hose reel */
 var st2=stageNode(g,"r96yard_ch2");
 potStill(st2,3.4,-3.1,.72,copper,iron,steel,brick);
 segment(st2,[-.2,3.6,-2.6],[2.6,3.1,-3.1],.09,copper);
 cy(st2,-4.6,1.5,-4.7,1.7,3,steel,14);
 cy(st2,-4.6,3.08,-4.7,1.8,.16,iron,14);
 segment(st2,[-4.6,2.9,-4.7],[-2.6,2.2,-2.9],.07,steel);
 var reel=cy(st2,8,1,3.4,1.5,.4,darkWood,14);
 reel.rotation.z=Math.PI/2;
 bx(st2,8,.5,3.4,.16,1,.16,iron);
 bx(st2,-8.1,1.1,-5,2.2,2.2,.24,olive);
 for(var ci=0;ci<5;ci++){
  bx(st2,-8.1,1.7,-4.82,1.7,.16,.08,copper);
  bx(st2,-8.1,.95,-4.82,1.7,.16,.08,steel);}
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, bottle shelf, barrel rack */
 var st3=stageNode(g,"r96yard_ch3");
 bx(st3,-8.2,2.5,5.6,.16,5,.16,darkWood);
 S.signMat=mat("r96y_sign","#f2d49a","#000000");
 bx(st3,-8.2,4.55,5.6,.1,1.05,3.4,S.signMat);
 bx(st3,-8.12,4.55,5.6,.04,.55,2.4,copper);
 bx(st3,-8.2,5.16,5.6,.2,.12,3.6,iron);
 [[-8.2,-5.6],[8.2,5.6]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,-4.4,1.5,-5.15,3.6,.14,.7,wood);
 bx(st3,-4.4,2.3,-5.15,3.6,.14,.7,wood);
 for(var pj=0;pj<7;pj++){
  cy(st3,-5.9+pj*.5,1.85,-5.15,.3,.55,
   pj%3===0?sage:pj%3===1?amber:cream,10);
  cy(st3,-5.9+pj*.5,2.62,-5.15,.28,.5,
   pj%2?cream:sage,10);}
 bx(st3,8.1,.4,1.2,.5,.8,3.4,darkWood);
 bx(st3,8.1,1.55,1.2,.5,.14,3.4,wood);
 [0,1.1,2.2].forEach(function(o,i){
  var bar=cy(st3,8.1,1.05,.1+o,1,1.2,
   i%2?wood:darkWood,12);
  bar.rotation.x=Math.PI/2;});
 segment(st3,[-8.2,4.9,5.6],[8.2,4.1,5.6],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.8+li*2.2,4.72-li*.11,5.6,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: column still, steam boiler, grain silo, cart */
 var st4=stageNode(g,"r96yard_ch4");
 cy(st4,7.6,3.4,-4.6,1.5,6.8,copper,16);
 for(var ri=0;ri<5;ri++)
  cy(st4,7.6,1+ri*1.25,-4.6,1.62,.18,iron,16);
 cy(st4,7.6,7.05,-4.6,.7,.55,copper,12,.45);
 segment(st4,[7.6,7.2,-4.6],[5.2,5.6,-4.9],.1,copper);
 cy(st4,5,2.2,-4.9,1.3,4.4,steel,14);
 cy(st4,-7.7,2.6,-4.9,2,5.2,canvas,14,1.2);
 cy(st4,-7.7,5.45,-4.9,2.1,.5,rust,14,.4);
 bx(st4,-7.7,.5,-3.6,.7,1,.7,iron);
 bx(st4,6.2,.62,4.9,2.5,.16,1.3,wood);
 [-.85,.85].forEach(function(o){
  var wheel=cy(st4,6.2+o,.42,4.9,.84,.16,iron,14);
  wheel.rotation.x=Math.PI/2;});
 segment(st4,[7.4,.7,4.6],[8.5,1.25,4.6],.05,steel);
 segment(st4,[7.4,.7,5.2],[8.5,1.25,5.2],.05,steel);
 cy(st4,5.9,1.15,4.9,.95,1.1,olive,12);
 cy(st4,6.8,1.1,4.9,.85,1,amber,12);
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, loading dock, pump */
 var st5=stageNode(g,"r96yard_ch5");
 bx(st5,8.2,3.1,-5.8,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r96y_beacon","#f2d49a","#000000");
 bx(st5,8.2,6.55,-5.8,.55,.7,.55,S.beaconMat);
 bx(st5,8.2,7,-5.8,.72,.14,.72,iron);
 segment(st5,[-8.2,5,5.6],[8.2,6.2,-5.8],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5.6+fj*2.25,5.28+fj*.15,4-fj*1.4,
   .5,.66,.035,fj%2?amber:cream,fj*.35);
 bx(st5,0,.55,6.3,7,.5,1.8,wood);
 [-3,-1,1,3].forEach(function(x){
  bx(st5,x,.28,6.3,.24,.56,1.6,darkWood);});
 bx(st5,-4.6,1,6.3,1.2,.9,1.1,canvas);
 cy(st5,4.6,1.25,6.3,.85,1.1,rust,12);
 bx(st5,-8.2,1,1.6,.5,2,.5,iron);
 segment(st5,[-8.2,1.9,1.6],[-7.4,1.5,1.6],.06,steel);
 cy(st5,-7.35,1.25,1.6,.3,.5,copper,10);
 S.yardStages[5]=st5;
 g.position.set(138,0,-84);g.rotation.y=.4;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceFuel,forceChapter){
 if(!S.yard)return {parts:0,drums:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var fuel=forceFuel!=null?forceFuel:resNow("fuel");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var drums=drumsFor(fuel);
 S.drums.forEach(function(b,i){
  b.setEnabled(i<drums)});
 S.yardChapter=chapter;S.drumsOn=drums;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,drums:drums,
  chapter:chapter};}
function hangar(parent,x,z,olive,iron,rust,winMat,ry){
 var n=stageNode(parent,"r96hangar");
 n.position.set(x,0,z);if(ry)n.rotation.y=ry;
 bx(n,0,3.4,-7,20,6.8,.4,olive);
 [-9.8,9.8].forEach(function(o){
  bx(n,o,3.4,0,.4,6.8,14,olive);});
 for(var i=0;i<5;i++){
  var a=(i-2)*.42;
  var panel=bx(n,Math.sin(a)*9.6,6.8+Math.cos(a)*3.4,
   0,4.6,.22,14.6,i%2?rust:iron);
  panel.rotation.z=-a;}
 bx(n,0,3.2,7.05,15,6.4,.25,iron);
 for(var d=0;d<5;d++)
  bx(n,-6+d*3,3.2,7.22,.18,6.4,.08,olive);
 bx(n,0,7.6,7.1,7,1,.15,winMat);
 [[-7.5],[7.5]].forEach(function(o){
  bx(n,o[0],2,7.15,2.2,2.4,.12,winMat);});
 return n;}
function plane(parent,x,z,cream,slate,rust,iron,ry){
 var n=stageNode(parent,"r96plane");
 n.position.set(x,0,z);if(ry)n.rotation.y=ry;
 var body=cy(n,0,2.6,0,2.6,17,cream,14,2.2);
 body.rotation.x=Math.PI/2;
 var nose=cy(n,0,2.6,9.3,2.2,2.2,slate,14,.7);
 nose.rotation.x=Math.PI/2;
 bx(n,0,3.6,7.6,1.7,.8,.9,slate);
 for(var i=0;i<7;i++)
  bx(n,1.32,3.1,5.4-i*1.6,.06,.55,.8,slate);
 bx(n,0,3.35,-.5,15,.28,2.6,slate);
 [-4.6,4.6].forEach(function(o){
  var eng=cy(n,o,2.5,.4,1.15,2.4,rust,12);
  eng.rotation.x=Math.PI/2;
  bx(n,o,2.5,1.75,.16,2.9,.1,iron);
  bx(n,o,2.5,1.75,2.9,.16,.1,iron);});
 bx(n,0,4.6,-7.9,.28,3.6,2.2,rust);
 bx(n,0,3.7,-8,6.4,.24,1.7,slate);
 [[-1.5,4.5],[1.5,4.5],[0,7.8]].forEach(function(p){
  segment(n,[p[0],1.7,p[1]],[p[0],.55,p[1]],.12,iron);
  var wheel=cy(n,p[0],.55,p[1],1.1,.35,iron,12);
  wheel.rotation.z=Math.PI/2;});
 bx(n,0,1.55,-2,2.2,.5,5,rust);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r96land",scene);
 var concrete=mat("r96l_conc","#8b8d84"),
  darkConc=mat("r96l_dconc","#4c4f4a"),
  steel=mat("r96l_steel","#6a7370"),
  iron=mat("r96l_iron","#2e3436"),
  slate=mat("r96l_slate","#3d5a63"),
  olive=mat("r96l_olive","#596348"),
  amber=mat("r96l_amber","#d58b45"),
  rust=mat("r96l_rust","#9a4a32"),
  cream=mat("r96l_cream","#ddd6c2"),
  canvas=mat("r96l_canvas","#8a7f63"),
  grass=mat("r96l_grass","#5c6b4a");
 S.winMat=mat("r96l_win","#e8a05a","#000000");
 bx(g,0,.18,0,150,.36,96,grass);
 /* runway with threshold bars and centreline dashes */
 bx(g,0,.42,16,132,.14,15,darkConc);
 for(var ci=0;ci<16;ci++)
  bx(g,-60+ci*8,.52,16,4,.06,.7,cream);
 [-63,63].forEach(function(x){
  for(var ti=0;ti<5;ti++)
   bx(g,x,.52,10.6+ti*2.7,5,.06,1.1,cream);});
 bx(g,-18,.4,-2,44,.12,9,concrete);
 bx(g,34,.4,2,30,.12,22,concrete);
 /* control tower with cab and antenna farm */
 var tower=stageNode(g,"r96tower");
 tower.position.set(34,0,-24);
 bx(tower,0,1.6,0,11,3.2,9,concrete);
 bx(tower,-3,2.2,4.56,2.4,1.8,.12,S.winMat);
 bx(tower,2.6,1.5,4.56,1.6,3,.12,iron);
 cy(tower,0,10.5,0,4.6,15,cream,10,3.6);
 cy(tower,0,17.2,0,5.2,1.4,rust,10);
 cy(tower,0,19.3,0,6.4,2.8,slate,8);
 for(var wi=0;wi<8;wi++){
  var wa=wi/8*Math.PI*2;
  bx(tower,Math.cos(wa)*3.05,19.5,Math.sin(wa)*3.05,
   1.9,1.7,.1,S.winMat,-wa+Math.PI/2);}
 cy(tower,0,21.2,0,6.9,.5,iron,8);
 bx(tower,0,23.4,0,.16,4.4,.16,steel);
 S.lampMat=mat("r96l_lamp","#e8a08a","#000000");
 bx(tower,0,25.8,0,.7,.7,.7,S.lampMat);
 segment(tower,[0,21.4,0],[7,15,4],.03,iron);
 segment(tower,[0,21.4,0],[-7,15,-4],.03,iron);
 for(var li=0;li<5;li++)
  bx(tower,-5.6+li*2.8,16.3,-3.2+li*1.6,
   .22,.28,.22,cream);
 /* hangars, parked plane, fuel farm, windsock */
 hangar(g,-44,-26,olive,iron,rust,S.winMat,.08);
 hangar(g,-8,-30,slate,iron,olive,S.winMat,-.05);
 plane(g,30,2,cream,slate,rust,iron,.5);
 plane(g,-30,-6,canvas,olive,rust,iron,-.9);
 [[52,-34],[60,-34],[56,-26]].forEach(function(p,i){
  cy(g,p[0],3.2,p[1],6.4,6.4,i%2?rust:cream,16);
  cy(g,p[0],6.6,p[1],6.7,.5,iron,16);
  bx(g,p[0],2,p[1]+3.25,1.4,2.6,.12,iron);});
 segment(g,[52,.6,-30],[34,.6,-14],.14,steel);
 bx(g,-58,4.5,2,.18,9,.18,steel);
 var sock=cy(g,-56.4,8.6,2,1,3.4,amber,10,.35);
 sock.rotation.z=Math.PI/2-.18;
 bx(g,-58,9.3,2,.9,.16,.16,iron);
 /* edge lights, fence, huts, crates, beacon mast */
 for(var ei=0;ei<12;ei++){
  bx(g,-62+ei*11.3,.75,8,.32,.7,.32,S.winMat);
  bx(g,-62+ei*11.3,.75,24,.32,.7,.32,S.winMat);}
 for(var fi=0;fi<28;fi++)
  bx(g,-70+fi*5.2,1,-44,.14,2,.14,darkConc);
 bx(g,0,1.85,-44,142,.1,.1,steel);
 [[-64,-38],[64,-12]].forEach(function(p,i){
  bx(g,p[0],1.8,p[1],6,3.6,4.4,i?canvas:olive);
  bx(g,p[0],3.8,p[1],6.6,.2,5,rust);
  bx(g,p[0]-1.4,1.35,p[1]+2.25,1.5,2.7,.12,iron);
  bx(g,p[0]+1.5,2.5,p[1]+2.25,1.3,1.1,.1,S.winMat);});
 [[14,-16],[17,-15],[15.5,-13]].forEach(function(p,i){
  bx(g,p[0],.8+i*.1,p[1],2.2,1.6,2.2,
   i%2?canvas:olive,0);});
 bx(g,68,6,-40,.18,12,.18,steel);
 bx(g,68,12.5,-40,.75,.75,.75,S.lampMat);
 bx(g,68,13.05,-40,.95,.14,.95,iron);
 g.position.set(-252,0,188);g.rotation.y=.5;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r96kit",scene);
 g.parent=truck;
 var steel=mat("r96t_steel","#454e4a"),
  iron=mat("r96t_iron","#2e3436"),
  olive=mat("r96t_olive","#596348"),
  amber=mat("r96t_amber","#d58b45"),
  cream=mat("r96t_cream","#ddd6c2"),
  slate=mat("r96t_slate","#3d5a63"),
  rust=mat("r96t_rust","#9a4a32"),
  canvas=mat("r96t_canvas","#8a7f63"),
  wood=mat("r96t_wood","#7a5c3a");
 /* ch6: roof cargo cage, crates, jerry cans, net, tarp */
 var st6=stageNode(g,"r96kit_ch6");
 S.kitLampMat=mat("r96t_lamp","#f2d49a","#000000");
 [-.78,.78].forEach(function(x){
  bx(st6,x,2.5,-1.2,.09,.09,3.1,steel);
  [-2.6,.2].forEach(function(z){
   segment(st6,[x,2.05,z],[x,2.5,z],.05,steel);});});
 [-2.6,-1.2,.2].forEach(function(z){
  bx(st6,0,2.5,z,1.65,.09,.09,steel);});
 bx(st6,-.4,2.82,-2,.72,.55,1,wood,.04);
 bx(st6,.42,2.8,-2.05,.68,.5,.9,olive,-.05);
 bx(st6,-.42,2.78,-.85,.7,.5,.95,canvas,.03);
 bx(st6,.4,2.86,-.8,.66,.62,.85,slate,-.04);
 bx(st6,0,3.32,-1.45,1.25,.42,1.6,canvas,.02);
 [-.55,0,.55].forEach(function(x){
  segment(st6,[x,3.56,-2.7],[x,3.56,-.2],.025,iron);});
 [-2.4,-1.45,-.5].forEach(function(z){
  segment(st6,[-.82,3.56,z],[.82,3.56,z],.025,iron);});
 [-.92,.92].forEach(function(x){
  [-1.9,-1.15].forEach(function(z,i){
   bx(st6,x,1.55,z,.24,.85,.55,i?rust:olive);
   bx(st6,x,2.02,z,.26,.12,.4,iron);});
  segment(st6,[x,2.1,-2.25],[x,2.1,-.8],.04,steel);});
 var roll=cy(st6,0,2.62,.62,.5,1.5,canvas,12);
 roll.rotation.z=Math.PI/2;
 [-.5,.5].forEach(function(x){
  bx(st6,x,2.62,.62,.12,.56,.56,iron);});
 S.kitStages[6]=st6;
 /* ch7: light bar, antenna whips, exhaust stack, flags */
 var st7=stageNode(g,"r96kit_ch7");
 bx(st7,0,2.42,1.62,1.7,.14,.3,iron);
 [-.62,-.21,.21,.62].forEach(function(x){
  bx(st7,x,2.42,1.8,.34,.3,.1,S.kitLampMat);
  bx(st7,x,2.42,1.72,.4,.36,.08,steel);});
 [-.85,.85].forEach(function(x){
  segment(st7,[x,1.9,1.62],[x,2.42,1.62],.05,steel);});
 segment(st7,[-.88,2.3,-2.7],[-1.05,4.3,-3.1],.025,iron);
 segment(st7,[.88,2.3,-2.7],[1.02,4.05,-3.05],.025,iron);
 bx(st7,-1.05,4.38,-3.1,.09,.16,.09,amber);
 bx(st7,1.02,4.13,-3.05,.09,.16,.09,rust);
 cy(st7,.92,2.2,.9,.2,2.2,steel,10);
 cy(st7,.92,3.36,.9,.26,.14,iron,10);
 segment(st7,[.92,1.2,.9],[.7,.75,.4],.07,iron);
 segment(st7,[-.85,2.9,1.55],[.85,2.9,1.55],.02,iron);
 for(var fj=0;fj<5;fj++)
  bx(st7,-.64+fj*.32,2.68,1.55,.24,.4,.03,
   fj%2?amber:cream,fj*.3);
 [-.8,.8].forEach(function(x){
  bx(st7,x,.62,-2.95,.5,.75,.08,iron);
  bx(st7,x,1.05,-2.95,.54,.14,.1,amber);});
 bx(st7,-.5,1.02,1.55,.65,.55,.8,canvas);
 bx(st7,.5,1.02,1.55,.65,.55,.8,wood);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,cage:false,lights:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  cage:chapter>=6,lights:chapter>=7,
  chapter:chapter};}
function sandReadout(type,dist){
 if(type!=="sandbag")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=8?"close":dist<=16?"good":"far";
 var text=band==="close"?
  "sandbags · "+Math.round(dist)+
   "m from the core, last line at the door, crouch and fire":
  band==="good"?
  "sandbags · "+Math.round(dist)+
   "m from the core, second line, slows them inside turret range":
  "sandbags · "+Math.round(dist)+
   "m from the core, too far out, a long repair walk in the dark";
 return {band:band,dist:Math.round(dist),text:text};}
function sandEl(){
 var el=document.getElementById("r96sand");
 if(!el){el=document.createElement("div");
  el.id="r96sand";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function sandTick(){
 var el=sandEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.sand&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=sandReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Sandbags</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastSandHTML){
  el.innerHTML=html;S.lastSandHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-138,PL.z+84);
  var cy2=dy>190;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x+252,PL.z-188);
  var ct=dt>520;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-138,PL.z+84);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("fire",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x+252,PL.z-188);
 if(dt<120&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("wind",clamp(.18-dt*.0012,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)sandTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF95&&
      DF95.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF96B={refreshYard:refreshYard,
 drumsFor:drumsFor,refreshKit:refreshKit,
 sandReadout:sandReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","sand","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,drumsOn:S.drumsOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 96 wiring: panel section, R96 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF96A?DF96A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF96B?DF96B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R96~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"96' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>EIGHTH MORNING · DISTILLERY "+
  "· AIRFIELD · ROUND 96</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Eighth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" eighth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Survivor checkpoint "+
  (a.survivor?"ON":"OFF")+" · "+
  (a.survivorSaves||0)+" saved, first light of day 8"+
  (a.survivorPending?", one pending":"")+"<br>"+
  "Laptop tab-return guard "+
  (a.returnGuard?"ON":"OFF")+
  " · "+(a.returnSaves||0)+" return checkpoints"+
  (a.lastReturnText?"<br>"+esc(a.lastReturnText):"")+
  "<br>Distillery yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.drumsOn||0)+
  "/12 fuel-drum stacks (stored fuel)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Airfield north-west horizon · "+
  (b.landParts||0)+" parts, tower, hangars, two "+
  "planes, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, cargo cage at chapter 6, light bar and "+
  "antennas at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Sandbag whisper "+(a.sand?"ON":"OFF")+
  " while placing sandbags<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r96='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r96='survivor'>Survivor checkpoint "+
  (a.survivor?"off":"on")+"</button>"+
  "<button data-r96='returnGuard'>Tab-return guard "+
  (a.returnGuard?"off":"on")+"</button>"+
  "<button data-r96='sounds'>Distillery sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r96='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r96='sand'>Sandbag whisper "+
  (a.sand?"off":"on")+"</button>"+
  "<button data-r96='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r96='copyreport'>Copy round 96 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r96]").forEach(
  function(btn){var act=btn.getAttribute("data-r96");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF96A)DF96A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF96A)DF96A.setPrefs(next);
    if(window.DF96B)DF96B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"96"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"96");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  survivor:!!a.survivor,
  returnGuard:!!a.returnGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  sand:!!a.sand,kitOn:!!a.kitOn,
  survivorSaves:a.survivorSaves||0,
  morningShown:a.morningShown||0,
  returnSaves:a.returnSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF96A)DF96A.setPrefs(data);
 if(window.DF96B)DF96B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF95&&DF95.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R96~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R96~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 96 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF95&&
      DF95.state().ready&&window.DF96A&&window.DF96B&&
      DF96B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF96A)DF96A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest96/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("eighth-morning-plate",function(){
  var wounds=DF96A.morningDecision(8,"day",20,1,140,40,
   true,false);
  var empty=DF96A.morningDecision(8,"day",20,6,20,40,
   true,false);
  var breached=DF96A.morningDecision(8,"day",20,6,140,10,
   true,false);
  var standing=DF96A.morningDecision(8,"day",20,6,140,40,
   true,false);
  var late=DF96A.morningDecision(8,"day",140,6,140,40,
   true,false);
  var day7=DF96A.morningDecision(7,"day",20,6,140,40,
   true,false);
  var night=DF96A.morningDecision(8,"night",20,6,140,40,
   true,false);
  return wounds.show&&empty.show&&breached.show&&
   standing.show&&
   wounds.title.indexOf("Wounds")>=0&&
   empty.title.indexOf("Magazines")>=0&&
   breached.title.indexOf("breached")>=0&&
   !late.show&&!day7.show&&!night.show?
   "Day 8 morning only, wounds, ammo and breaches "+
   "read in the title, then it leaves":false;});
 step("survivor-checkpoint",function(){
  var dawn=DF96A.survivorDecision(8,"day",false,true,
   false,false);
  var again=DF96A.survivorDecision(8,"day",true,true,
   false,false);
  var before=DF96A.survivorDecision(7,"day",false,true,
   false,false);
  var night=DF96A.survivorDecision(8,"night",false,true,
   false,false);
  var busy=DF96A.survivorDecision(8,"day",false,true,
   false,true);
  var susp=DF96A.survivorDecision(8,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 8, "+
   "busy and suspended postpone":false;});
 step("laptop-tab-return-guard",function(){
  var quick=DF96A.returnDecision(20,true,false,false,
   true);
  var away=DF96A.returnDecision(600,true,false,false,
   true);
  var busy=DF96A.returnDecision(600,true,false,true,
   true);
  var susp=DF96A.returnDecision(600,true,true,false,
   true);
  var off=DF96A.returnDecision(600,true,false,false,
   false);
  var menu=DF96A.returnDecision(600,false,false,false,
   true);
  return !quick.save&&away.save&&away.mins===10&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !off.save&&!menu.save?
   "checkpoints on return after 45s away, "+
   "busy and suspended postpone":false;});
 step("distillery-yard",function(){
  var f1=DF96B.refreshYard(0,1);
  var f3=DF96B.refreshYard(26,3);
  var f5=DF96B.refreshYard(90,5);
  DF96B.refreshYard();
  var b=DF96B.state();
  return b.yard&&f5.parts>=110&&
   f1.drums===0&&f3.drums===6&&f5.drums===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full fuel, drum stacks "+
   "track stored fuel 0/6/12, chapters 2-5 add stages":
   false;});
 step("airfield",function(){
  var b=DF96B.state();
  return b.land&&b.landParts>=180?
   b.landParts+" parts north-west horizon, tower, "+
   "hangars, two planes, runway":false;});
 step("truck-kit",function(){
  var t1=DF96B.refreshKit(1);
  var t6=DF96B.refreshKit(6);
  var t7=DF96B.refreshKit(7);
  DF96B.refreshKit();
  var b=DF96B.state();
  return b.kit&&b.kitParts>=45&&
   !t1.cage&&t6.cage&&!t6.lights&&t7.lights&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; cargo cage at "+
   "chapter 6, light bar and antennas at 7":false;});
 step("sandbag-whisper",function(){
  var close=DF96B.sandReadout("sandbag",5);
  var good=DF96B.sandReadout("sandbag",12);
  var far=DF96B.sandReadout("sandbag",24);
  var wall=DF96B.sandReadout("wall",12);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r96",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R96 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r96proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 96 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 96\n"+JSON.stringify(DF96.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF96={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   survivorSaves:a.survivorSaves,
   returnSaves:a.returnSaves,
   lastReturnText:a.lastReturnText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,drumsOn:b.drumsOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 97: ninth-morning plate, week-two checkpoint
   autosave, laptop unplug guard. DF97A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 weekTwo:true,unplugGuard:true,sounds:true,
 beacon:true,wire:true,kitOn:true,
 weekSaves:0,morningShown:0,unplugSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,weekDone:false,pendingAt:0,
 unplugPendingAt:0,unplugLevel:0,lastUnplugAt:0,
 lastUnplugText:"",lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r97")||"null");
 if(p){["morning","weekTwo","unplugGuard","sounds",
  "beacon","wire","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["weekSaves","morningShown","unplugSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r97",JSON.stringify({
  morning:S.morning,weekTwo:S.weekTwo,
  unplugGuard:S.unplugGuard,sounds:S.sounds,
  beacon:S.beacon,wire:S.wire,
  kitOn:S.kitOn,weekSaves:S.weekSaves,
  morningShown:S.morningShown,
  unplugSaves:S.unplugSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF97&&
 DF97.refreshSections)DF97.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== ninth morning: week two starts on stores ===== */
function morningDecision(day,phase,elapsed,food,water,
 elec,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==9)return {show:false,reason:"ninth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 food=Math.max(0,Number(food)||0);
 water=Math.max(0,Number(water)||0);
 elec=Math.max(0,Number(elec)||0);
 var title,text;
 if(food<8){
  title="Pantry thin · hunt and harvest first";
  text="Week two does not care that you survived "+
   "week one. Fill the shelves today: gardens, "+
   "kitchens and every unsearched pantry on the map.";}
 else if(water<8){
  title="Barrels low · water before walls";
  text="Collectors, wells and every clean tank you "+
   "can haul from. Thirst ends more runs than teeth do.";}
 else if(elec<10){
  title="Grid hungry · feed the generator";
  text="Turrets and floodlights are only promises "+
   "without power. Fuel, components and a second "+
   "generator buy you the next seven nights.";}
 else{
  title="Stores deep · spend week two getting unfair";
  text="Food, water and power all hold. Push the "+
   "perimeter out, layer the lanes, and make the "+
   "next Blood Moon somebody else's problem.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r97morning");
 if(!el){el=document.createElement("div");
  el.id="r97morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.55);"+
   "border-left:3px solid #8da77c;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===9&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("food"),resNow("water"),resNow("elec"),true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#b7cfa4;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Ninth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== week-two checkpoint: day 9, saved at dawn ===== */
function weekDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==9)
  return {save:false,reason:"ninth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"week-two checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"week two begins, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function weekTick(){
 if(!(window.G&&G.playing))return;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=weekDecision(G.day,G.phase,S.weekDone,
  true,suspended,busy);
 if(!S.weekTwo){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=weekDecision(G.day,G.phase,S.weekDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("week-two")!==false)}catch(e){}
   if(ok){S.weekSaves++;S.weekDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop unplug guard: charger out, checkpoint in ===== */
function unplugDecision(charging,level,playing,suspended,
 busy,enabled,sinceLastSec){
 level=clamp(Number(level)||0,0,1);
 if(!enabled)return {save:false,reason:"guard off"};
 if(charging)return {save:false,
  reason:"still on charger power"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(level>0.6)return {save:false,
  reason:"battery at "+Math.round(level*100)+
   "%, no checkpoint needed yet"};
 if(sinceLastSec<900)return {save:false,
  reason:"unplug checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"unplug checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"unplug checkpoint postponed, sheet or modal open"};
 return {save:true,pct:Math.round(level*100),
  reason:"charger unplugged at "+Math.round(level*100)+
   "% battery, checkpoint saved"};}
function unplugTick(){
 if(!S.unplugPendingAt)return;
 var now=Date.now();
 if(now<S.unplugPendingAt)return;
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d=unplugDecision(false,S.unplugLevel,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.unplugGuard,(now-S.lastUnplugAt)/1000);
 if(d.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("unplug")!==false)}catch(e){}
  if(ok){S.unplugSaves++;S.unplugPendingAt=0;
   S.lastUnplugAt=now;S.lastUnplugText=d.reason;
   playSample("static",.12);storePrefs();
   refreshSections();
   if(window.toast)toast(
    "<b>On battery now.</b><br>"+esc(d.reason)+".",5200);}
  else S.unplugPendingAt=now+8000;}
 else if(d.postpone)S.unplugPendingAt=now+3000;
 else S.unplugPendingAt=0;}
if(navigator.getBattery)navigator.getBattery()
 .then(function(bat){
  bat.addEventListener("chargingchange",function(){
   if(bat.charging)return;
   S.unplugLevel=bat.level;
   var d=unplugDecision(false,bat.level,
    !!(window.G&&G.playing),suspendedNow(),
    !!(window.G&&(G.sheetOpen||G.modalOpen)),
    S.unplugGuard,(Date.now()-S.lastUnplugAt)/1000);
   if(d.save||d.postpone)
    S.unplugPendingAt=Date.now()+1200;});})
 .catch(function(){});
function copyReport(){
 var a=window.DF97A?DF97A.state():{};
 var b=window.DF97B?DF97B.state():{};
 var text="Dead Frequency round 97 report\n"+
  "Ninth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" ninth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nWeek-two checkpoints saved: "+
  (a.weekSaves||0)+" (once, first light of day 9)"+
  "\nLaptop unplug guard "+
  (a.unplugGuard?"on":"off")+", "+(a.unplugSaves||0)+
  " unplug checkpoints"+
  (a.lastUnplugText?" ("+a.lastUnplugText+")":"")+
  "\nCannery yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.cansOn||0)+
  "/12 can stacks (stored food)"+
  "\nCanal lock parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", recovery boards and jack at chapter 6, "+
  "snorkel and sliders at 7"+
  "\nWire whisper while placing barbed wire"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 97 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();weekTick();unplugTick();}
window.DF97A={morningDecision:morningDecision,
 weekDecision:weekDecision,
 unplugDecision:unplugDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","weekTwo","unplugGuard","sounds",
   "beacon","wire","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["weekSaves","morningShown","unplugSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r97morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  weekTwo:S.weekTwo,unplugGuard:S.unplugGuard,
  sounds:S.sounds,beacon:S.beacon,
  wire:S.wire,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  weekSaves:S.weekSaves,
  weekPending:!!S.pendingAt,
  unplugSaves:S.unplugSaves,
  unplugPending:!!S.unplugPendingAt,
  lastUnplugText:S.lastUnplugText||null,
  errors:S.errors};}};
})();
;
/* Round 97 continued: cannery yard, canal lock,
   truck recovery kit, wire whisper. DF97B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 wire:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,cans:[],cansOn:-1,
 signMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastWireHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r97")||"null");
 if(p)["sounds","beacon","wire","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r97bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r97cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r97moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function canStack(parent,x,z,tin,olive,amber,iron,seed){
 var n=stageNode(parent,"r97cans");
 n.position.set(x,0,z);n.rotation.y=seed*.04;
 bx(n,0,.09,0,1.9,.18,1.3,iron);
 for(var r=0;r<3;r++)for(var c=0;c<4;c++)
  cy(n,-.66+c*.44,.42+r*.48,-.3+(r%2)*.6,.36,.44,
   (c+r+seed)%3===0?amber:(c+r)%2?olive:tin,10);
 bx(n,0,1.72,0,1.8,.1,1.2,iron);
 return n;}
function cansFor(food){var n=Number(food)||0;
 return n>=70?12:n>=58?11:n>=48?10:n>=40?9:
  n>=33?8:n>=27?7:n>=21?6:n>=16?5:
  n>=12?4:n>=8?3:n>=4?2:n>0?1:0;}
function retort(parent,x,z,scale,steel,iron,rust,amber){
 var n=stageNode(parent,"r97retort");
 n.position.set(x,0,z);n.scaling.setAll(scale);
 var body=cy(n,0,1.7,0,2.2,4.4,steel,16);
 body.rotation.x=Math.PI/2;
 var door=cy(n,0,1.7,2.35,1.9,.28,rust,16);
 door.rotation.x=Math.PI/2;
 cy(n,0,1.7,2.58,.5,.3,iron,10).rotation.x=Math.PI/2;
 [-1.5,0,1.5].forEach(function(o){
  var band=cy(n,0,1.7,o,2.34,.18,iron,16);
  band.rotation.x=Math.PI/2;});
 [-1.4,1.4].forEach(function(o){
  bx(n,-.8,.45,o,.24,.9,.24,iron);
  bx(n,.8,.45,o,.24,.9,.24,iron);});
 segment(n,[.7,2.7,-1.6],[1.7,3.4,-2.2],.09,steel);
 cy(n,1.75,1.6,-2.25,.55,3.2,amber,10);
 bx(n,-1.5,2.5,1.6,.5,.7,.12,iron);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r97yard",scene);
 var wood=mat("r97y_wood","#7a5c3a"),
  darkWood=mat("r97y_dwood","#54402a"),
  steel=mat("r97y_steel","#6a7370"),
  iron=mat("r97y_iron","#2e3436"),
  olive=mat("r97y_olive","#596348"),
  sage=mat("r97y_sage","#8da77c"),
  cream=mat("r97y_cream","#e3dcc4"),
  amber=mat("r97y_amber","#d58b45"),
  tin=mat("r97y_tin","#b9bcb2"),
  rust=mat("r97y_rust","#9a4a32"),
  brick=mat("r97y_brick","#7d4636"),
  canvas=mat("r97y_canvas","#8a7f63"),
  gravel=mat("r97y_gravel","#6b6a60");
 S.glowMat=mat("r97y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,18,.14,13,gravel);
 /* cannery shed: brick walls, open front, sawtooth roof */
 bx(g,0,2.7,-5.6,11,5.4,.3,brick);
 [-5.4,5.4].forEach(function(x){
  bx(g,x,2.7,-2.6,.3,5.4,6.2,brick);});
 [-3.6,0,3.6].forEach(function(x,i){
  var roof=bx(g,x,6.1,-2.6,3.8,.16,7.2,
   i%2?rust:iron);
  roof.rotation.z=.3;
  bx(g,x+1.75,6.55,-2.6,.14,1.1,7.2,S.glowMat);});
 bx(g,0,5.5,.4,11.2,.5,.3,darkWood);
 [-5.4,-2.7,0,2.7,5.4].forEach(function(x){
  bx(g,x,2.75,.4,.28,5.5,.28,darkWood);});
 [-3.4,3.4].forEach(function(x){
  bx(g,x,3.8,-5.42,1.5,1.3,.1,S.glowMat);
  bx(g,x,3.8,-5.36,.09,1.3,.06,iron);});
 bx(g,0,4.95,-5.42,4.6,.55,.1,tin);
 retort(g,-2.2,-2.8,1,steel,iron,rust,amber);
 /* conveyor with cans, sorting table, crates */
 bx(g,3.4,1.05,-1.6,1.1,.16,6.4,iron);
 [-4.4,-2.6,-.8,1].forEach(function(z){
  bx(g,2.95,.52,z,.14,1.04,.14,steel);
  bx(g,3.85,.52,z,.14,1.04,.14,steel);});
 for(var ci=0;ci<9;ci++)
  cy(g,3.4,1.36,-4.3+ci*.68,.36,.44,
   ci%3===0?amber:ci%3===1?olive:tin,10);
 bx(g,5.6,.95,-4.9,2.4,.16,1.1,wood);
 [-.9,.9].forEach(function(o){
  bx(g,5.6+o,.48,-4.9,.16,.95,.95,darkWood);});
 [[-7.4,-3.6],[-7.4,-1.2],[7.4,-3.4]].forEach(
  function(p,i){
   bx(g,p[0],.55,p[1],1.5,1.1,1.5,i%2?canvas:wood,i*.15);
   bx(g,p[0],1.35,p[1],1.2,.5,1.2,canvas,-i*.1);});
 [[-7.6,1.8],[7.6,1.6]].forEach(function(p,i){
  cy(g,p[0],.72,p[1],1.05,1.44,i?rust:olive,12);
  cy(g,p[0],1.48,p[1],1.1,.1,iron,12);});
 S.cans=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.cans.push(canStack(g,-6.6+col*2.65,
   3.4+row*2.2,tin,olive,amber,iron,bi));}
 /* ch2: second retort, label press, steam pipes, hopper */
 var st2=stageNode(g,"r97yard_ch2");
 retort(st2,1.8,-3.4,.72,steel,iron,rust,amber);
 bx(st2,-5.2,1.1,-4.8,1.8,2.2,1.2,olive);
 cy(st2,-5.2,2.5,-4.8,1.1,.6,tin,12,.6);
 bx(st2,-5.2,1.5,-4.15,1.2,.8,.08,cream);
 segment(st2,[-1,3.4,-3.4],[1,3,-3.6],.08,steel);
 segment(st2,[-5.2,2.8,-4.8],[-3,3.2,-3.2],.06,steel);
 var hop=cy(st2,7.6,3,-4.8,2.2,2.4,canvas,12,.7);
 bx(st2,7.6,1.2,-4.8,.7,1.6,.7,iron);
 [[-8.1,4.8],[8.1,4.8]].forEach(function(p){
  bx(st2,p[0],.8,p[1],1.4,1.6,1.2,wood);});
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, shelf of jars, hand truck */
 var st3=stageNode(g,"r97yard_ch3");
 bx(st3,-8.2,2.5,5.6,.16,5,.16,darkWood);
 S.signMat=mat("r97y_sign","#f2d49a","#000000");
 bx(st3,-8.2,4.55,5.6,.1,1.05,3.4,S.signMat);
 bx(st3,-8.12,4.55,5.6,.04,.55,2.4,rust);
 bx(st3,-8.2,5.16,5.6,.2,.12,3.6,iron);
 [[-8.2,-5.6],[8.2,5.6]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,-4.4,1.5,-5.15,3.6,.14,.7,wood);
 bx(st3,-4.4,2.3,-5.15,3.6,.14,.7,wood);
 for(var pj=0;pj<7;pj++){
  cy(st3,-5.9+pj*.5,1.85,-5.15,.3,.55,
   pj%3===0?sage:pj%3===1?amber:cream,10);
  cy(st3,-5.9+pj*.5,2.62,-5.15,.28,.5,
   pj%2?cream:sage,10);}
 segment(st3,[6.4,.2,2.2],[6.4,1.7,2.9],.06,steel);
 bx(st3,6.4,.85,2.55,.8,.1,.9,iron);
 [-.35,.35].forEach(function(o){
  var wheel=cy(st3,6.4+o,.3,2.25,.6,.14,iron,12);
  wheel.rotation.z=Math.PI/2;});
 bx(st3,6.4,1.15,2.6,.7,.55,.7,olive);
 segment(st3,[-8.2,4.9,5.6],[8.2,4.1,5.6],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.8+li*2.2,4.72-li*.11,5.6,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: boiler house stack, water tank, forklift, pallets */
 var st4=stageNode(g,"r97yard_ch4");
 cy(st4,7.6,4.4,-4.6,1.3,8.8,brick,14,1);
 cy(st4,7.6,9.05,-4.6,1.45,.5,iron,14);
 bx(st4,6.2,1.4,-4.6,1.8,2.8,2.2,rust);
 segment(st4,[6.2,2.6,-4.6],[7.2,3.4,-4.6],.12,iron);
 cy(st4,-7.7,3.4,-4.9,2.1,3.4,steel,14);
 cy(st4,-7.7,5.3,-4.9,2.2,.45,rust,14,.5);
 [-.8,.8].forEach(function(o){
  bx(st4,-7.7+o,.85,-4.9,.18,1.7,.18,iron);});
 bx(st4,6.4,.75,4.6,1.5,1.1,2.4,amber);
 bx(st4,6.4,1.75,3.9,1.3,.9,1,iron);
 [-.55,.55].forEach(function(o){
  bx(st4,6.4+o,1.9,5.95,.14,3.4,.14,iron);
  var wheel=cy(st4,6.4+o,.42,5.2,.84,.3,iron,12);
  wheel.rotation.z=Math.PI/2;
  var wheel2=cy(st4,6.4+o,.34,3.9,.68,.28,iron,12);
  wheel2.rotation.z=Math.PI/2;});
 bx(st4,6.4,3.35,5.95,1.3,.16,.14,steel);
 bx(st4,6.4,.32,6.6,1.3,.1,1.2,steel);
 bx(st4,6.4,.95,6.6,1.15,1.1,1.1,olive);
 [[-6.8,5.9],[-4.9,5.9]].forEach(function(p){
  bx(st4,p[0],.14,p[1],1.7,.28,1.4,wood);
  bx(st4,p[0],.75,p[1],1.4,.95,1.15,canvas);});
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, loading dock, scale */
 var st5=stageNode(g,"r97yard_ch5");
 bx(st5,8.2,3.1,-5.8,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r97y_beacon","#f2d49a","#000000");
 bx(st5,8.2,6.55,-5.8,.55,.7,.55,S.beaconMat);
 bx(st5,8.2,7,-5.8,.72,.14,.72,iron);
 segment(st5,[-8.2,5,5.6],[8.2,6.2,-5.8],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5.6+fj*2.25,5.28+fj*.15,4-fj*1.4,
   .5,.66,.035,fj%2?amber:cream,fj*.35);
 bx(st5,0,.55,6.3,7,.5,1.8,wood);
 [-3,-1,1,3].forEach(function(x){
  bx(st5,x,.28,6.3,.24,.56,1.6,darkWood);});
 bx(st5,-4.6,1,6.3,1.2,.9,1.1,canvas);
 cy(st5,4.6,1.25,6.3,.85,1.1,tin,12);
 bx(st5,-8.2,.5,1.6,1.6,1,1.6,iron);
 bx(st5,-8.2,1.9,1.6,.16,1.9,.16,steel);
 bx(st5,-8.2,2.95,1.6,.8,.55,.1,cream);
 S.yardStages[5]=st5;
 g.position.set(-148,0,-28);g.rotation.y=-.4;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceFood,forceChapter){
 if(!S.yard)return {parts:0,cans:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var cans=cansFor(food);
 S.cans.forEach(function(b,i){
  b.setEnabled(i<cans)});
 S.yardChapter=chapter;S.cansOn=cans;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,cans:cans,
  chapter:chapter};}
function narrowboat(parent,x,z,hull,cabin,roof,iron,
 cream,ry){
 var n=stageNode(parent,"r97boat");
 n.position.set(x,0,z);if(ry)n.rotation.y=ry;
 bx(n,0,.85,0,3.2,1.1,19,hull);
 var bow=bx(n,0,.85,10.6,2.2,1.05,2.6,hull);
 bow.rotation.y=.0;bow.scaling.x=.55;
 bx(n,0,1.5,0,3.3,.22,19.4,iron);
 bx(n,0,2.35,-1,2.7,1.5,10.5,cabin);
 bx(n,0,3.2,-1,2.95,.22,11,roof);
 for(var i=0;i<5;i++){
  bx(n,1.38,2.5,2.6-i*1.9,.06,.7,1.1,cream);
  bx(n,-1.38,2.5,2.6-i*1.9,.06,.7,1.1,cream);}
 bx(n,0,2.1,5.6,2.4,1,3.4,cabin);
 cy(n,.7,3.8,-3.4,.34,1.1,iron,10);
 bx(n,-.7,3.45,.5,1,.3,2.2,cream);
 bx(n,0,1.75,-8.6,2.2,.5,2.4,iron);
 segment(n,[0,1.9,-9.4],[0,2.7,-10.6],.07,iron);
 return n;}
function lockGate(parent,x,z,wood,iron,ry){
 var n=stageNode(parent,"r97gate");
 n.position.set(x,0,z);if(ry)n.rotation.y=ry;
 for(var i=0;i<5;i++)
  bx(n,-3.2+i*1.6,2.6,0,1.5,5.2,.32,wood);
 [.7,2.6,4.5].forEach(function(y){
  bx(n,0,y,.24,8.2,.4,.14,iron);});
 segment(n,[-3.8,.6,.3],[3.8,4.6,.3],.16,iron);
 segment(n,[-3.8,4.6,.3],[3.8,.6,.3],.16,iron);
 bx(n,-4.3,3,0,.5,6,.5,iron);
 bx(n,4.3,3,0,.5,6,.5,iron);
 segment(n,[-4.3,5.6,0],[-8.5,6.4,2.6],.14,wood);
 segment(n,[4.3,5.6,0],[8.5,6.4,2.6],.14,wood);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r97land",scene);
 var concrete=mat("r97l_conc","#8b8d84"),
  darkConc=mat("r97l_dconc","#4c4f4a"),
  steel=mat("r97l_steel","#6a7370"),
  iron=mat("r97l_iron","#2e3436"),
  slate=mat("r97l_slate","#3d5a63"),
  olive=mat("r97l_olive","#596348"),
  amber=mat("r97l_amber","#d58b45"),
  rust=mat("r97l_rust","#9a4a32"),
  cream=mat("r97l_cream","#ddd6c2"),
  canvas=mat("r97l_canvas","#8a7f63"),
  water=mat("r97l_water","#33565c"),
  grass=mat("r97l_grass","#5c6b4a"),
  wood=mat("r97l_wood","#7a5c3a"),
  brick=mat("r97l_brick","#7d4636");
 S.winMat=mat("r97l_win","#e8a05a","#000000");
 bx(g,0,.18,0,150,.36,96,grass);
 /* canal channel running the long way, towpath beside */
 bx(g,0,.4,0,146,.14,13,water);
 bx(g,0,.44,8.6,146,.18,3.4,concrete);
 bx(g,0,.44,-8.6,146,.18,3.4,concrete);
 for(var wi=0;wi<18;wi++)
  bx(g,-68+wi*8,.5,(wi%3-1)*3.4,3.4,.05,.5,slate);
 /* lock chamber: stone walls, two gate pairs, paddles */
 [-7.4,7.4].forEach(function(z){
  bx(g,-6,2.4,z,44,4.8,1.6,concrete);
  bx(g,-6,4.95,z,44,.35,2,darkConc);});
 lockGate(g,-24,0,wood,iron,Math.PI/2);
 lockGate(g,12,0,wood,iron,Math.PI/2);
 [[-24,-9.5],[-24,9.5],[12,-9.5],[12,9.5]]
  .forEach(function(p){
   bx(g,p[0],1.1,p[1],.6,2.2,.6,iron);
   var wheel=cy(g,p[0],2.45,p[1],.95,.16,rust,12);
   wheel.rotation.x=Math.PI/2;});
 for(var bi=0;bi<10;bi++){
  cy(g,-44+bi*9.5,.85,10.6,.42,1.1,iron,10);
  cy(g,-44+bi*9.5,1.45,10.6,.5,.16,cream,10);}
 narrowboat(g,-8,0,rust,olive,iron,iron,cream,
  Math.PI/2);
 narrowboat(g,44,-1.5,slate,cream,rust,iron,amber,
  Math.PI/2+.04);
 narrowboat(g,-52,1,olive,canvas,iron,iron,cream,
  Math.PI/2-.03);
 /* lock keeper cottage, bridge, crane, huts */
 var cot=stageNode(g,"r97cottage");
 cot.position.set(-6,0,-22);
 bx(cot,0,2.2,0,11,4.4,8,cream);
 var roofL=bx(cot,-2.9,5.5,0,6.4,.2,9,rust);
 roofL.rotation.z=.42;
 var roofR=bx(cot,2.9,5.5,0,6.4,.2,9,rust);
 roofR.rotation.z=-.42;
 bx(cot,0,6.75,0,.5,.3,9,iron);
 bx(cot,-2.6,1.5,4.06,1.7,3,.14,olive);
 [[2.4,2.7],[-4,2.7],[4.2,2.7]].forEach(function(p){
  bx(cot,p[0],p[1],4.06,1.5,1.4,.12,S.winMat);
  bx(cot,p[0],p[1],4.12,.09,1.4,.06,iron);});
 cy(cot,3.6,6.6,-2,.8,2.4,brick,10);
 bx(cot,0,.35,5.6,7,.7,2.6,concrete);
 for(var fi=0;fi<7;fi++)
  bx(cot,-4.8+fi*1.6,.85,7.4,.12,1.7,.12,wood);
 bx(cot,0,1.35,7.4,10,.1,.1,wood);
 var bridge=stageNode(g,"r97bridge");
 bridge.position.set(30,0,0);
 for(var si=0;si<7;si++){
  var a=(si-3)*.3;
  var slab=bx(bridge,0,4.6+Math.cos(a)*2.6,
   Math.sin(a)*11,5,.5,4.4,brick);
  slab.rotation.x=-a;}
 [-2.4,2.4].forEach(function(x){
  for(var pi=0;pi<9;pi++){
   var pa=(pi-4)*.24;
   bx(bridge,x,5.6+Math.cos(pa)*2.6,Math.sin(pa)*11,
    .18,1.1,.18,iron);}
  segment(bridge,[x,6.4,-10.5],[x,7.6,0],.09,iron);
  segment(bridge,[x,7.6,0],[x,6.4,10.5],.09,iron);});
 bx(bridge,0,2,-12.5,6,4,3,concrete);
 bx(bridge,0,2,12.5,6,4,3,concrete);
 var crane=stageNode(g,"r97crane");
 crane.position.set(58,0,16);
 cy(crane,0,.7,0,4.4,1.4,concrete,14);
 bx(crane,0,5.4,0,1.1,8.4,1.1,steel);
 segment(crane,[0,9.4,0],[-11,12.6,-6],.3,steel);
 segment(crane,[0,9.4,0],[6,10.8,3.4],.22,steel);
 bx(crane,6.6,9.9,3.8,1.6,1.8,1.6,iron);
 segment(crane,[-11,12.6,-6],[-11,6.4,-6],.05,iron);
 bx(crane,-11,5.7,-6,1.7,1.3,1.7,canvas);
 bx(crane,0,3.2,1.1,2,2.2,1.2,S.winMat);
 [[-58,-20],[64,-18],[-34,20]].forEach(
  function(p,i){
   bx(g,p[0],1.8,p[1],6.4,3.6,4.6,
    i%2?canvas:olive);
   bx(g,p[0],3.8,p[1],7,.2,5.2,rust);
   bx(g,p[0]-1.5,1.35,p[1]+2.36,1.5,2.7,.12,iron);
   bx(g,p[0]+1.6,2.5,p[1]+2.36,1.3,1.1,.1,S.winMat);});
 [[18,16],[21,15],[19.5,13]].forEach(function(p,i){
  bx(g,p[0],.8+i*.1,p[1],2.2,1.6,2.2,
   i%2?canvas:wood,0);});
 for(var li=0;li<9;li++){
  bx(g,-60+li*15,2.2,11.8,.16,4.4,.16,iron);
  bx(g,-60+li*15,4.65,11.8,.42,.55,.42,S.winMat);
  bx(g,-60+li*15,5.02,11.8,.56,.12,.56,iron);}
 for(var ri=0;ri<26;ri++)
  bx(g,-70+ri*5.6,1.1,-13.5-(ri%3),.14,2.2,.14,
   ri%2?olive:grass,(ri%5)*.12);
 S.lampMat=mat("r97l_lamp","#e8a08a","#000000");
 bx(g,68,6,-30,.18,12,.18,steel);
 bx(g,68,12.5,-30,.75,.75,.75,S.lampMat);
 bx(g,68,13.05,-30,.95,.14,.95,iron);
 g.position.set(266,0,-164);g.rotation.y=-.5;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r97kit",scene);
 g.parent=truck;
 var steel=mat("r97t_steel","#454e4a"),
  iron=mat("r97t_iron","#2e3436"),
  olive=mat("r97t_olive","#596348"),
  amber=mat("r97t_amber","#d58b45"),
  cream=mat("r97t_cream","#ddd6c2"),
  slate=mat("r97t_slate","#3d5a63"),
  rust=mat("r97t_rust","#9a4a32"),
  canvas=mat("r97t_canvas","#8a7f63"),
  wood=mat("r97t_wood","#7a5c3a");
 /* ch6: recovery boards, hi-lift jack, spare carrier */
 var st6=stageNode(g,"r97kit_ch6");
 S.kitLampMat=mat("r97t_lamp","#f2d49a","#000000");
 [-1.02,1.02].forEach(function(x){
  var board=bx(st6,x,1.35,-.4,.1,.62,2.5,amber);
  for(var gi=0;gi<7;gi++)
   bx(st6,x+(x<0?-.07:.07),1.35,-1.45+gi*.35,
    .05,.5,.14,iron);
  segment(st6,[x,1.75,-1.6],[x,1.75,.8],.035,steel);});
 segment(st6,[-.95,.55,1.5],[-.95,2.35,1.5],.09,rust);
 bx(st6,-.95,1.15,1.5,.24,.5,.3,iron);
 bx(st6,-.95,.48,1.5,.4,.12,.5,iron);
 segment(st6,[-.95,2.2,1.5],[-.6,2.75,1.5],.045,steel);
 bx(st6,-.55,2.8,1.5,.14,.2,.14,iron);
 var spare=cy(st6,0,1.35,-3.15,1.25,.42,iron,16);
 spare.rotation.x=Math.PI/2;
 var hub=cy(st6,0,1.35,-3.4,.55,.12,steel,12);
 hub.rotation.x=Math.PI/2;
 segment(st6,[-.6,.75,-2.8],[0,1.3,-3.1],.06,steel);
 segment(st6,[.6,.75,-2.8],[0,1.3,-3.1],.06,steel);
 bx(st6,.62,2.15,-2.5,.7,.6,.9,olive);
 bx(st6,-.62,2.15,-2.5,.7,.6,.9,canvas);
 S.kitStages[6]=st6;
 /* ch7: snorkel, rock sliders, roof beacon, mud flaps */
 var st7=stageNode(g,"r97kit_ch7");
 segment(st7,[.98,.95,1.35],[.98,2.75,1.35],.11,iron);
 segment(st7,[.98,2.75,1.35],[.98,2.95,1.75],.11,iron);
 bx(st7,.98,2.98,1.88,.3,.3,.34,iron);
 bx(st7,.98,2.98,2.06,.24,.22,.05,slate);
 [-.35,.55,1.45].forEach(function(z){
  bx(st7,.98,1.35,z,.08,.3,.08,steel);});
 [-1.05,1.05].forEach(function(x){
  segment(st7,[x,.48,-1.9],[x,.48,1.9],.09,steel);
  [-1.4,0,1.4].forEach(function(z){
   segment(st7,[x,.48,z],[x*.82,.62,z],.05,iron);});
  bx(st7,x,.45,-2.55,.5,.8,.08,iron);
  bx(st7,x,.82,-2.55,.54,.14,.1,amber);});
 bx(st7,0,2.62,.2,.34,.3,.34,S.kitLampMat);
 bx(st7,0,2.42,.2,.44,.12,.44,iron);
 segment(st7,[-.8,2.5,-2.6],[.8,2.5,-2.6],.02,iron);
 for(var fj=0;fj<5;fj++)
  bx(st7,-.64+fj*.32,2.28,-2.6,.24,.4,.03,
   fj%2?amber:cream,fj*.3);
 bx(st7,-.5,1.02,1.55,.65,.55,.8,wood);
 bx(st7,.5,1.02,1.55,.65,.55,.8,slate);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,recovery:false,snorkel:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  recovery:chapter>=6,snorkel:chapter>=7,
  chapter:chapter};}
function wireReadout(type,dist){
 if(type!=="wire")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=8?"close":dist<=16?"good":"far";
 var text=band==="close"?
  "wire · "+Math.round(dist)+
   "m from the core, slows them at the door, mind your own feet":
  band==="good"?
  "wire · "+Math.round(dist)+
   "m from the core, tangles the lane inside turret range":
  "wire · "+Math.round(dist)+
   "m from the core, too far out, they will be through before it matters";
 return {band:band,dist:Math.round(dist),text:text};}
function wireEl(){
 var el=document.getElementById("r97wire");
 if(!el){el=document.createElement("div");
  el.id="r97wire";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function wireTick(){
 var el=wireEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.wire&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=wireReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Wire</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastWireHTML){
  el.innerHTML=html;S.lastWireHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+148,PL.z+28);
  var cy2=dy>190;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-266,PL.z+164);
  var ct=dt>520;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+148,PL.z+28);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("clink2",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x-266,PL.z+164);
 if(dt<120&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("waves",clamp(.18-dt*.0012,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)wireTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF96&&
      DF96.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF97B={refreshYard:refreshYard,
 cansFor:cansFor,refreshKit:refreshKit,
 wireReadout:wireReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","wire","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,cansOn:S.cansOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 97 wiring: panel section, R97 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF97A?DF97A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF97B?DF97B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~","~R97~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R97~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(!S.saveWrapped)wrapSave();}catch(e){}
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"97' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>NINTH MORNING · CANNERY "+
  "· CANAL LOCK · ROUND 97</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Ninth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" ninth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Week-two checkpoint "+
  (a.weekTwo?"ON":"OFF")+" · "+
  (a.weekSaves||0)+" saved, first light of day 9"+
  (a.weekPending?", one pending":"")+"<br>"+
  "Laptop unplug guard "+
  (a.unplugGuard?"ON":"OFF")+
  " · "+(a.unplugSaves||0)+" unplug checkpoints"+
  (a.lastUnplugText?"<br>"+esc(a.lastUnplugText):"")+
  "<br>Cannery yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.cansOn||0)+
  "/12 can stacks (stored food)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Canal lock south-east horizon · "+
  (b.landParts||0)+" parts, lock gates, three "+
  "narrowboats, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, recovery boards and jack at chapter 6, "+
  "snorkel and sliders at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Wire whisper "+(a.wire?"ON":"OFF")+
  " while placing barbed wire<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r97='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r97='weekTwo'>Week-two checkpoint "+
  (a.weekTwo?"off":"on")+"</button>"+
  "<button data-r97='unplugGuard'>Unplug guard "+
  (a.unplugGuard?"off":"on")+"</button>"+
  "<button data-r97='sounds'>Cannery sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r97='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r97='wire'>Wire whisper "+
  (a.wire?"off":"on")+"</button>"+
  "<button data-r97='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r97='copyreport'>Copy round 97 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r97]").forEach(
  function(btn){var act=btn.getAttribute("data-r97");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF97A)DF97A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF97A)DF97A.setPrefs(next);
    if(window.DF97B)DF97B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"97"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"97");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  weekTwo:!!a.weekTwo,
  unplugGuard:!!a.unplugGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  wire:!!a.wire,kitOn:!!a.kitOn,
  weekSaves:a.weekSaves||0,
  morningShown:a.morningShown||0,
  unplugSaves:a.unplugSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF97A)DF97A.setPrefs(data);
 if(window.DF97B)DF97B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF96&&DF96.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R97~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R97~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 97 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF96&&
      DF96.state().ready&&window.DF97A&&window.DF97B&&
      DF97B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF97A)DF97A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest97/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("ninth-morning-plate",function(){
  var pantry=DF97A.morningDecision(9,"day",20,2,20,30,
   true,false);
  var barrels=DF97A.morningDecision(9,"day",20,20,2,30,
   true,false);
  var grid=DF97A.morningDecision(9,"day",20,20,20,2,
   true,false);
  var deep=DF97A.morningDecision(9,"day",20,20,20,30,
   true,false);
  var late=DF97A.morningDecision(9,"day",140,20,20,30,
   true,false);
  var day8=DF97A.morningDecision(8,"day",20,20,20,30,
   true,false);
  var night=DF97A.morningDecision(9,"night",20,20,20,30,
   true,false);
  return pantry.show&&barrels.show&&grid.show&&
   deep.show&&
   pantry.title.indexOf("Pantry")>=0&&
   barrels.title.indexOf("Barrels")>=0&&
   grid.title.indexOf("Grid")>=0&&
   !late.show&&!day8.show&&!night.show?
   "Day 9 morning only, food, water and power "+
   "read in the title, then it leaves":false;});
 step("week-two-checkpoint",function(){
  var dawn=DF97A.weekDecision(9,"day",false,true,
   false,false);
  var again=DF97A.weekDecision(9,"day",true,true,
   false,false);
  var before=DF97A.weekDecision(8,"day",false,true,
   false,false);
  var night=DF97A.weekDecision(9,"night",false,true,
   false,false);
  var busy=DF97A.weekDecision(9,"day",false,true,
   false,true);
  var susp=DF97A.weekDecision(9,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 9, "+
   "busy and suspended postpone":false;});
 step("laptop-unplug-guard",function(){
  var full=DF97A.unplugDecision(false,.85,true,false,
   false,true,9999);
  var low=DF97A.unplugDecision(false,.45,true,false,
   false,true,9999);
  var plugged=DF97A.unplugDecision(true,.45,true,false,
   false,true,9999);
  var busy=DF97A.unplugDecision(false,.45,true,false,
   true,true,9999);
  var susp=DF97A.unplugDecision(false,.45,true,true,
   false,true,9999);
  var recent=DF97A.unplugDecision(false,.45,true,false,
   false,true,60);
  var off=DF97A.unplugDecision(false,.45,true,false,
   false,false,9999);
  return !full.save&&low.save&&low.pct===45&&
   !plugged.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save?
   "checkpoints when unplugged at 60% or under, "+
   "busy and suspended postpone":false;});
 step("cannery-yard",function(){
  var f1=DF97B.refreshYard(0,1);
  var f3=DF97B.refreshYard(21,3);
  var f5=DF97B.refreshYard(70,5);
  DF97B.refreshYard();
  var b=DF97B.state();
  return b.yard&&f5.parts>=110&&
   f1.cans===0&&f3.cans===6&&f5.cans===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, can stacks "+
   "track stored food 0/6/12, chapters 2-5 add stages":
   false;});
 step("canal-lock",function(){
  var b=DF97B.state();
  return b.land&&b.landParts>=180?
   b.landParts+" parts south-east horizon, lock "+
   "gates, three narrowboats, bridge":false;});
 step("truck-kit",function(){
  var t1=DF97B.refreshKit(1);
  var t6=DF97B.refreshKit(6);
  var t7=DF97B.refreshKit(7);
  DF97B.refreshKit();
  var b=DF97B.state();
  return b.kit&&b.kitParts>=45&&
   !t1.recovery&&t6.recovery&&!t6.snorkel&&t7.snorkel&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; recovery boards "+
   "and jack at chapter 6, snorkel and sliders at 7":false;});
 step("wire-whisper",function(){
  var close=DF97B.wireReadout("wire",5);
  var good=DF97B.wireReadout("wire",12);
  var far=DF97B.wireReadout("wire",24);
  var wall=DF97B.wireReadout("wall",12);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r97",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R97 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r97proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 97 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 97\n"+JSON.stringify(DF97.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF97={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   weekSaves:a.weekSaves,
   unplugSaves:a.unplugSaves,
   lastUnplugText:a.lastUnplugText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,cansOn:b.cansOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 98: tenth-morning plate, day-ten checkpoint
   autosave, laptop thermal guard. DF98A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 tenDay:true,thermalGuard:true,sounds:true,
 beacon:true,mine:true,kitOn:true,
 tenSaves:0,morningShown:0,thermalSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,tenDone:false,pendingAt:0,
 thermalPendingAt:0,lastThermalAt:0,
 frameAcc:0,frameN:0,hotWindows:0,avgMs:0,
 lastFrameAt:0,lastThermalText:"",lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r98")||"null");
 if(p){["morning","tenDay","thermalGuard","sounds",
  "beacon","mine","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["tenSaves","morningShown","thermalSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r98",JSON.stringify({
  morning:S.morning,tenDay:S.tenDay,
  thermalGuard:S.thermalGuard,sounds:S.sounds,
  beacon:S.beacon,mine:S.mine,
  kitOn:S.kitOn,tenSaves:S.tenSaves,
  morningShown:S.morningShown,
  thermalSaves:S.thermalSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF98&&
 DF98.refreshSections)DF98.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== tenth morning: double digits, arsenal check ===== */
function morningDecision(day,phase,elapsed,ammo,metal,
 comp,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==10)return {show:false,reason:"tenth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 ammo=Math.max(0,Number(ammo)||0);
 metal=Math.max(0,Number(metal)||0);
 comp=Math.max(0,Number(comp)||0);
 var title,text;
 if(ammo<60){
  title="Magazines thin · feed the guns first";
  text="Double digits now, and the horde scales "+
   "with you. Craft, loot and trade for rounds "+
   "today; a quiet turret is just scenery.";}
 else if(metal<8){
  title="Steel short · walls will not mend themselves";
  text="Metal is the bottleneck. Strip wrecks, "+
   "run the foundry, and patch every lane "+
   "before the next big night tests it.";}
 else if(comp<6){
  title="Components scarce · tech stalls without them";
  text="Turrets, traps and the good upgrades all "+
   "eat components. Sweep the workshops and "+
   "electronics shops while the sun is up.";}
 else{
  title="Arsenal deep · spend day ten getting unfair";
  text="Ammo, steel and components all hold. "+
   "Layer the lanes, sight the turrets, and make "+
   "the second Blood Moon a formality.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r98morning");
 if(!el){el=document.createElement("div");
  el.id="r98morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.55);"+
   "border-left:3px solid #8da77c;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===10&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("ammo"),resNow("metal"),resNow("comp"),true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#b7cfa4;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Tenth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-ten checkpoint: double digits at dawn ===== */
function tenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==10)
  return {save:false,reason:"tenth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-ten checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"double digits, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function tenTick(){
 if(!(window.G&&G.playing))return;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=tenDecision(G.day,G.phase,S.tenDone,
  true,suspended,busy);
 if(!S.tenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=tenDecision(G.day,G.phase,S.tenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-ten")!==false)}catch(e){}
   if(ok){S.tenSaves++;S.tenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop thermal guard: sustained heat, checkpoint ===== */
function thermalDecision(avgMs,windows,playing,suspended,
 busy,enabled,sinceLastSec){
 avgMs=Math.max(0,Number(avgMs)||0);
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(avgMs<26)return {save:false,
  reason:"frames at "+avgMs.toFixed(1)+
   "ms average, laptop coping"};
 if(windows<3)return {save:false,
  reason:"heat spike only, watching"};
 if(sinceLastSec<1800)return {save:false,
  reason:"thermal checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"thermal checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"thermal checkpoint postponed, sheet or modal open"};
 return {save:true,ms:Math.round(avgMs),
  reason:"sustained "+Math.round(avgMs)+
   "ms frames, checkpoint saved before throttling bites"};}
function thermalTick(){
 if(!S.thermalPendingAt)return;
 var now=Date.now();
 if(now<S.thermalPendingAt)return;
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var d=thermalDecision(S.avgMs,3,
  !!(window.G&&G.playing),suspendedNow(),busy,
  S.thermalGuard,(now-S.lastThermalAt)/1000);
 if(d.save){var ok=false;
  try{ok=!!(window.DF42&&
   DF42.autosave("thermal")!==false)}catch(e){}
  if(ok){S.thermalSaves++;S.thermalPendingAt=0;
   S.lastThermalAt=now;S.lastThermalText=d.reason;
   S.hotWindows=0;
   playSample("static",.12);storePrefs();
   refreshSections();
   if(window.toast)toast(
    "<b>Running hot.</b><br>"+esc(d.reason)+
    ". Consider dropping quality a notch.",6200);}
  else S.thermalPendingAt=now+8000;}
 else if(d.postpone)S.thermalPendingAt=now+3000;
 else S.thermalPendingAt=0;}
function frameSampler(t){
 requestAnimationFrame(frameSampler);
 if(!S.thermalGuard||!(window.G&&G.playing)||
  document.hidden){S.lastFrameAt=0;return;}
 if(S.lastFrameAt){var dt=t-S.lastFrameAt;
  if(dt>0&&dt<250){S.frameAcc+=dt;S.frameN++;}}
 S.lastFrameAt=t;
 if(S.frameN>=240){
  S.avgMs=S.frameAcc/S.frameN;
  S.frameAcc=0;S.frameN=0;
  if(S.avgMs>=26)S.hotWindows++;
  else S.hotWindows=0;
  var d=thermalDecision(S.avgMs,S.hotWindows,
   true,suspendedNow(),
   !!(G.sheetOpen||G.modalOpen),S.thermalGuard,
   (Date.now()-S.lastThermalAt)/1000);
  if(d.save||d.postpone)
   S.thermalPendingAt=Date.now()+800;}}
requestAnimationFrame(frameSampler);
function copyReport(){
 var a=window.DF98A?DF98A.state():{};
 var b=window.DF98B?DF98B.state():{};
 var text="Dead Frequency round 98 report\n"+
  "Tenth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" tenth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-ten checkpoints saved: "+
  (a.tenSaves||0)+" (once, first light of day 10)"+
  "\nLaptop thermal guard "+
  (a.thermalGuard?"on":"off")+", "+(a.thermalSaves||0)+
  " thermal checkpoints"+
  (a.lastThermalText?" ("+a.lastThermalText+")":"")+
  "\nOrdnance depot chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.cratesOn||0)+
  "/12 ammo crate stacks (stored ammo)"+
  "\nDry dock parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", sand channels and roof basket at chapter 6, "+
  "aux lamps and skid plates at 7"+
  "\nMine whisper while placing mines"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 98 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();tenTick();thermalTick();}
window.DF98A={morningDecision:morningDecision,
 tenDecision:tenDecision,
 thermalDecision:thermalDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","tenDay","thermalGuard","sounds",
   "beacon","mine","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["tenSaves","morningShown","thermalSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.morning){var el=document.getElementById(
   "r98morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  tenDay:S.tenDay,thermalGuard:S.thermalGuard,
  sounds:S.sounds,beacon:S.beacon,
  mine:S.mine,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  tenSaves:S.tenSaves,
  tenPending:!!S.pendingAt,
  thermalSaves:S.thermalSaves,
  thermalPending:!!S.thermalPendingAt,
  avgMs:Math.round(S.avgMs*10)/10,
  lastThermalText:S.lastThermalText||null,
  errors:S.errors};}};
})();
;
/* Round 98 continued: ordnance depot, dry dock,
   truck desert kit, mine whisper. DF98B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 mine:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,crates:[],cratesOn:-1,
 signMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastMineHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r98")||"null");
 if(p)["sounds","beacon","mine","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r98bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r98cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r98moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function crateStack(parent,x,z,tin,olive,amber,iron,seed){
 var n=stageNode(parent,"r98crates");
 n.position.set(x,0,z);n.rotation.y=seed*.04;
 bx(n,0,.09,0,1.9,.18,1.3,iron);
 for(var r=0;r<3;r++)for(var c=0;c<4;c++)
  cy(n,-.66+c*.44,.42+r*.48,-.3+(r%2)*.6,.36,.44,
   (c+r+seed)%3===0?amber:(c+r)%2?olive:tin,10);
 bx(n,0,1.72,0,1.8,.1,1.2,iron);
 return n;}
function cratesFor(ammo){var n=Number(ammo)||0;
 return n>=320?12:n>=260?11:n>=210?10:n>=170?9:
  n>=140?8:n>=115?7:n>=92?6:n>=72?5:
  n>=54?4:n>=38?3:n>=24?2:n>=10?1:0;}
function retort(parent,x,z,scale,steel,iron,rust,amber){
 var n=stageNode(parent,"r98retort");
 n.position.set(x,0,z);n.scaling.setAll(scale);
 var body=cy(n,0,1.7,0,2.2,4.4,steel,16);
 body.rotation.x=Math.PI/2;
 var door=cy(n,0,1.7,2.35,1.9,.28,rust,16);
 door.rotation.x=Math.PI/2;
 cy(n,0,1.7,2.58,.5,.3,iron,10).rotation.x=Math.PI/2;
 [-1.5,0,1.5].forEach(function(o){
  var band=cy(n,0,1.7,o,2.34,.18,iron,16);
  band.rotation.x=Math.PI/2;});
 [-1.4,1.4].forEach(function(o){
  bx(n,-.8,.45,o,.24,.9,.24,iron);
  bx(n,.8,.45,o,.24,.9,.24,iron);});
 segment(n,[.7,2.7,-1.6],[1.7,3.4,-2.2],.09,steel);
 cy(n,1.75,1.6,-2.25,.55,3.2,amber,10);
 bx(n,-1.5,2.5,1.6,.5,.7,.12,iron);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r98yard",scene);
 var wood=mat("r98y_wood","#7a5c3a"),
  darkWood=mat("r98y_dwood","#54402a"),
  steel=mat("r98y_steel","#6a7370"),
  iron=mat("r98y_iron","#2e3436"),
  olive=mat("r98y_olive","#596348"),
  sage=mat("r98y_sage","#8da77c"),
  cream=mat("r98y_cream","#e3dcc4"),
  amber=mat("r98y_amber","#a8432f"),
  tin=mat("r98y_tin","#8a8d84"),
  rust=mat("r98y_rust","#7c4a30"),
  brick=mat("r98y_brick","#5d6058"),
  canvas=mat("r98y_canvas","#6d7256"),
  gravel=mat("r98y_gravel","#6b6a60");
 S.glowMat=mat("r98y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,18,.14,13,gravel);
 /* depot shed: concrete walls, open front, shallow roof */
 bx(g,0,2.7,-5.6,11,5.4,.3,brick);
 [-5.4,5.4].forEach(function(x){
  bx(g,x,2.7,-2.6,.3,5.4,6.2,brick);});
 [-3.6,0,3.6].forEach(function(x,i){
  var roof=bx(g,x,6.1,-2.6,3.8,.16,7.2,
   i%2?rust:iron);
  roof.rotation.z=.14;
  bx(g,x+1.75,6.55,-2.6,.14,1.1,7.2,S.glowMat);});
 bx(g,0,5.5,.4,11.2,.5,.3,darkWood);
 [-5.4,-2.7,0,2.7,5.4].forEach(function(x){
  bx(g,x,2.75,.4,.28,5.5,.28,darkWood);});
 [-3.4,3.4].forEach(function(x){
  bx(g,x,3.8,-5.42,1.5,1.3,.1,S.glowMat);
  bx(g,x,3.8,-5.36,.09,1.3,.06,iron);});
 bx(g,0,4.95,-5.42,4.6,.55,.1,tin);
 retort(g,-2.2,-2.8,1,steel,iron,rust,amber);
 /* loading conveyor with shells, sorting table, crates */
 bx(g,3.4,1.05,-1.6,1.1,.16,6.4,iron);
 [-4.4,-2.6,-.8,1].forEach(function(z){
  bx(g,2.95,.52,z,.14,1.04,.14,steel);
  bx(g,3.85,.52,z,.14,1.04,.14,steel);});
 for(var ci=0;ci<9;ci++)
  cy(g,3.4,1.36,-4.3+ci*.68,.36,.44,
   ci%3===0?amber:ci%3===1?olive:tin,10);
 bx(g,5.6,.95,-4.9,2.4,.16,1.1,wood);
 [-.9,.9].forEach(function(o){
  bx(g,5.6+o,.48,-4.9,.16,.95,.95,darkWood);});
 [[-7.4,-3.6],[-7.4,-1.2],[7.4,-3.4]].forEach(
  function(p,i){
   bx(g,p[0],.55,p[1],1.5,1.1,1.5,i%2?canvas:wood,i*.15);
   bx(g,p[0],1.35,p[1],1.2,.5,1.2,canvas,-i*.1);});
 [[-7.6,1.8],[7.6,1.6]].forEach(function(p,i){
  cy(g,p[0],.72,p[1],1.05,1.44,i?rust:olive,12);
  cy(g,p[0],1.48,p[1],1.1,.1,iron,12);});
 S.crates=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.crates.push(crateStack(g,-6.6+col*2.65,
   3.4+row*2.2,tin,olive,amber,iron,bi));}
 /* ch2: second retort, label press, steam pipes, hopper */
 var st2=stageNode(g,"r98yard_ch2");
 retort(st2,1.8,-3.4,.72,steel,iron,rust,amber);
 bx(st2,-5.2,1.1,-4.8,1.8,2.2,1.2,olive);
 cy(st2,-5.2,2.5,-4.8,1.1,.6,tin,12,.6);
 bx(st2,-5.2,1.5,-4.15,1.2,.8,.08,cream);
 segment(st2,[-1,3.4,-3.4],[1,3,-3.6],.08,steel);
 segment(st2,[-5.2,2.8,-4.8],[-3,3.2,-3.2],.06,steel);
 var hop=cy(st2,7.6,3,-4.8,2.2,2.4,canvas,12,.7);
 bx(st2,7.6,1.2,-4.8,.7,1.6,.7,iron);
 [[-8.1,4.8],[8.1,4.8]].forEach(function(p){
  bx(st2,p[0],.8,p[1],1.4,1.6,1.2,wood);});
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, shelf of jars, hand truck */
 var st3=stageNode(g,"r98yard_ch3");
 bx(st3,-8.2,2.5,5.6,.16,5,.16,darkWood);
 S.signMat=mat("r98y_sign","#f2d49a","#000000");
 bx(st3,-8.2,4.55,5.6,.1,1.05,3.4,S.signMat);
 bx(st3,-8.12,4.55,5.6,.04,.55,2.4,rust);
 bx(st3,-8.2,5.16,5.6,.2,.12,3.6,iron);
 [[-8.2,-5.6],[8.2,5.6]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,-4.4,1.5,-5.15,3.6,.14,.7,wood);
 bx(st3,-4.4,2.3,-5.15,3.6,.14,.7,wood);
 for(var pj=0;pj<7;pj++){
  cy(st3,-5.9+pj*.5,1.85,-5.15,.3,.55,
   pj%3===0?sage:pj%3===1?amber:cream,10);
  cy(st3,-5.9+pj*.5,2.62,-5.15,.28,.5,
   pj%2?cream:sage,10);}
 segment(st3,[6.4,.2,2.2],[6.4,1.7,2.9],.06,steel);
 bx(st3,6.4,.85,2.55,.8,.1,.9,iron);
 [-.35,.35].forEach(function(o){
  var wheel=cy(st3,6.4+o,.3,2.25,.6,.14,iron,12);
  wheel.rotation.z=Math.PI/2;});
 bx(st3,6.4,1.15,2.6,.7,.55,.7,olive);
 segment(st3,[-8.2,4.9,5.6],[8.2,4.1,5.6],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.8+li*2.2,4.72-li*.11,5.6,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: boiler house stack, water tank, forklift, pallets */
 var st4=stageNode(g,"r98yard_ch4");
 cy(st4,7.6,4.4,-4.6,1.3,8.8,brick,14,1);
 cy(st4,7.6,9.05,-4.6,1.45,.5,iron,14);
 bx(st4,6.2,1.4,-4.6,1.8,2.8,2.2,rust);
 segment(st4,[6.2,2.6,-4.6],[7.2,3.4,-4.6],.12,iron);
 cy(st4,-7.7,3.4,-4.9,2.1,3.4,steel,14);
 cy(st4,-7.7,5.3,-4.9,2.2,.45,rust,14,.5);
 [-.8,.8].forEach(function(o){
  bx(st4,-7.7+o,.85,-4.9,.18,1.7,.18,iron);});
 bx(st4,6.4,.75,4.6,1.5,1.1,2.4,amber);
 bx(st4,6.4,1.75,3.9,1.3,.9,1,iron);
 [-.55,.55].forEach(function(o){
  bx(st4,6.4+o,1.9,5.95,.14,3.4,.14,iron);
  var wheel=cy(st4,6.4+o,.42,5.2,.84,.3,iron,12);
  wheel.rotation.z=Math.PI/2;
  var wheel2=cy(st4,6.4+o,.34,3.9,.68,.28,iron,12);
  wheel2.rotation.z=Math.PI/2;});
 bx(st4,6.4,3.35,5.95,1.3,.16,.14,steel);
 bx(st4,6.4,.32,6.6,1.3,.1,1.2,steel);
 bx(st4,6.4,.95,6.6,1.15,1.1,1.1,olive);
 [[-6.8,5.9],[-4.9,5.9]].forEach(function(p){
  bx(st4,p[0],.14,p[1],1.7,.28,1.4,wood);
  bx(st4,p[0],.75,p[1],1.4,.95,1.15,canvas);});
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, loading dock, scale */
 var st5=stageNode(g,"r98yard_ch5");
 bx(st5,8.2,3.1,-5.8,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r98y_beacon","#f2d49a","#000000");
 bx(st5,8.2,6.55,-5.8,.55,.7,.55,S.beaconMat);
 bx(st5,8.2,7,-5.8,.72,.14,.72,iron);
 segment(st5,[-8.2,5,5.6],[8.2,6.2,-5.8],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st5,-5.6+fj*2.25,5.28+fj*.15,4-fj*1.4,
   .5,.66,.035,fj%2?amber:cream,fj*.35);
 bx(st5,0,.55,6.3,7,.5,1.8,wood);
 [-3,-1,1,3].forEach(function(x){
  bx(st5,x,.28,6.3,.24,.56,1.6,darkWood);});
 bx(st5,-4.6,1,6.3,1.2,.9,1.1,canvas);
 cy(st5,4.6,1.25,6.3,.85,1.1,tin,12);
 bx(st5,-8.2,.5,1.6,1.6,1,1.6,iron);
 bx(st5,-8.2,1.9,1.6,.16,1.9,.16,steel);
 bx(st5,-8.2,2.95,1.6,.8,.55,.1,cream);
 S.yardStages[5]=st5;
 g.position.set(-164,0,34);g.rotation.y=.5;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceAmmo,forceChapter){
 if(!S.yard)return {parts:0,crates:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var ammo=forceAmmo!=null?forceAmmo:resNow("ammo");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var crates=cratesFor(ammo);
 S.crates.forEach(function(b,i){
  b.setEnabled(i<crates)});
 S.yardChapter=chapter;S.cratesOn=crates;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,crates:crates,
  chapter:chapter};}
function narrowboat(parent,x,z,hull,cabin,roof,iron,
 cream,ry){
 var n=stageNode(parent,"r98boat");
 n.position.set(x,0,z);if(ry)n.rotation.y=ry;
 bx(n,0,.85,0,3.2,1.1,19,hull);
 var bow=bx(n,0,.85,10.6,2.2,1.05,2.6,hull);
 bow.rotation.y=.0;bow.scaling.x=.55;
 bx(n,0,1.5,0,3.3,.22,19.4,iron);
 bx(n,0,2.35,-1,2.7,1.5,10.5,cabin);
 bx(n,0,3.2,-1,2.95,.22,11,roof);
 for(var i=0;i<5;i++){
  bx(n,1.38,2.5,2.6-i*1.9,.06,.7,1.1,cream);
  bx(n,-1.38,2.5,2.6-i*1.9,.06,.7,1.1,cream);}
 bx(n,0,2.1,5.6,2.4,1,3.4,cabin);
 cy(n,.7,3.8,-3.4,.34,1.1,iron,10);
 bx(n,-.7,3.45,.5,1,.3,2.2,cream);
 bx(n,0,1.75,-8.6,2.2,.5,2.4,iron);
 segment(n,[0,1.9,-9.4],[0,2.7,-10.6],.07,iron);
 return n;}
function lockGate(parent,x,z,wood,iron,ry){
 var n=stageNode(parent,"r98gate");
 n.position.set(x,0,z);if(ry)n.rotation.y=ry;
 for(var i=0;i<5;i++)
  bx(n,-3.2+i*1.6,2.6,0,1.5,5.2,.32,wood);
 [.7,2.6,4.5].forEach(function(y){
  bx(n,0,y,.24,8.2,.4,.14,iron);});
 segment(n,[-3.8,.6,.3],[3.8,4.6,.3],.16,iron);
 segment(n,[-3.8,4.6,.3],[3.8,.6,.3],.16,iron);
 bx(n,-4.3,3,0,.5,6,.5,iron);
 bx(n,4.3,3,0,.5,6,.5,iron);
 segment(n,[-4.3,5.6,0],[-8.5,6.4,2.6],.14,wood);
 segment(n,[4.3,5.6,0],[8.5,6.4,2.6],.14,wood);
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r98land",scene);
 var concrete=mat("r98l_conc","#8b8d84"),
  darkConc=mat("r98l_dconc","#4c4f4a"),
  steel=mat("r98l_steel","#6a7370"),
  iron=mat("r98l_iron","#2e3436"),
  slate=mat("r98l_slate","#3d5a63"),
  olive=mat("r98l_olive","#596348"),
  amber=mat("r98l_amber","#d58b45"),
  rust=mat("r98l_rust","#9a4a32"),
  cream=mat("r98l_cream","#ddd6c2"),
  canvas=mat("r98l_canvas","#8a7f63"),
  water=mat("r98l_water","#4a4d45"),
  grass=mat("r98l_grass","#565a4c"),
  wood=mat("r98l_wood","#7a5c3a"),
  brick=mat("r98l_brick","#7d4636");
 S.winMat=mat("r98l_win","#e8a05a","#000000");
 bx(g,0,.18,0,150,.36,96,grass);
 /* dry basin running the long way, keel blocks beside */
 bx(g,0,.4,0,146,.14,13,water);
 bx(g,0,.44,8.6,146,.18,3.4,concrete);
 bx(g,0,.44,-8.6,146,.18,3.4,concrete);
 for(var wi=0;wi<18;wi++)
  bx(g,-68+wi*8,.5,(wi%3-1)*3.4,3.4,.05,.5,slate);
 /* lock chamber: stone walls, two gate pairs, paddles */
 [-7.4,7.4].forEach(function(z){
  bx(g,-6,2.4,z,44,4.8,1.6,concrete);
  bx(g,-6,4.95,z,44,.35,2,darkConc);});
 lockGate(g,-24,0,wood,iron,Math.PI/2);
 lockGate(g,12,0,wood,iron,Math.PI/2);
 [[-24,-9.5],[-24,9.5],[12,-9.5],[12,9.5]]
  .forEach(function(p){
   bx(g,p[0],1.1,p[1],.6,2.2,.6,iron);
   var wheel=cy(g,p[0],2.45,p[1],.95,.16,rust,12);
   wheel.rotation.x=Math.PI/2;});
 for(var bi=0;bi<10;bi++){
  cy(g,-44+bi*9.5,.85,10.6,.42,1.1,iron,10);
  cy(g,-44+bi*9.5,1.45,10.6,.5,.16,cream,10);}
 narrowboat(g,-8,0,rust,olive,iron,iron,cream,
  Math.PI/2);
 narrowboat(g,44,-1.5,slate,cream,rust,iron,amber,
  Math.PI/2+.04);
 narrowboat(g,-52,1,olive,canvas,iron,iron,cream,
  Math.PI/2-.03);
 /* lock keeper cottage, bridge, crane, huts */
 var cot=stageNode(g,"r98cottage");
 cot.position.set(-6,0,-22);
 bx(cot,0,2.2,0,11,4.4,8,cream);
 var roofL=bx(cot,-2.9,5.5,0,6.4,.2,9,rust);
 roofL.rotation.z=.42;
 var roofR=bx(cot,2.9,5.5,0,6.4,.2,9,rust);
 roofR.rotation.z=-.42;
 bx(cot,0,6.75,0,.5,.3,9,iron);
 bx(cot,-2.6,1.5,4.06,1.7,3,.14,olive);
 [[2.4,2.7],[-4,2.7],[4.2,2.7]].forEach(function(p){
  bx(cot,p[0],p[1],4.06,1.5,1.4,.12,S.winMat);
  bx(cot,p[0],p[1],4.12,.09,1.4,.06,iron);});
 cy(cot,3.6,6.6,-2,.8,2.4,brick,10);
 bx(cot,0,.35,5.6,7,.7,2.6,concrete);
 for(var fi=0;fi<7;fi++)
  bx(cot,-4.8+fi*1.6,.85,7.4,.12,1.7,.12,wood);
 bx(cot,0,1.35,7.4,10,.1,.1,wood);
 var bridge=stageNode(g,"r98bridge");
 bridge.position.set(30,0,0);
 for(var si=0;si<7;si++){
  var a=(si-3)*.3;
  var slab=bx(bridge,0,4.6+Math.cos(a)*2.6,
   Math.sin(a)*11,5,.5,4.4,brick);
  slab.rotation.x=-a;}
 [-2.4,2.4].forEach(function(x){
  for(var pi=0;pi<9;pi++){
   var pa=(pi-4)*.24;
   bx(bridge,x,5.6+Math.cos(pa)*2.6,Math.sin(pa)*11,
    .18,1.1,.18,iron);}
  segment(bridge,[x,6.4,-10.5],[x,7.6,0],.09,iron);
  segment(bridge,[x,7.6,0],[x,6.4,10.5],.09,iron);});
 bx(bridge,0,2,-12.5,6,4,3,concrete);
 bx(bridge,0,2,12.5,6,4,3,concrete);
 var crane=stageNode(g,"r98crane");
 crane.position.set(58,0,16);
 cy(crane,0,.7,0,4.4,1.4,concrete,14);
 bx(crane,0,5.4,0,1.1,8.4,1.1,steel);
 segment(crane,[0,9.4,0],[-11,12.6,-6],.3,steel);
 segment(crane,[0,9.4,0],[6,10.8,3.4],.22,steel);
 bx(crane,6.6,9.9,3.8,1.6,1.8,1.6,iron);
 segment(crane,[-11,12.6,-6],[-11,6.4,-6],.05,iron);
 bx(crane,-11,5.7,-6,1.7,1.3,1.7,canvas);
 bx(crane,0,3.2,1.1,2,2.2,1.2,S.winMat);
 [[-58,-20],[64,-18],[-34,20]].forEach(
  function(p,i){
   bx(g,p[0],1.8,p[1],6.4,3.6,4.6,
    i%2?canvas:olive);
   bx(g,p[0],3.8,p[1],7,.2,5.2,rust);
   bx(g,p[0]-1.5,1.35,p[1]+2.36,1.5,2.7,.12,iron);
   bx(g,p[0]+1.6,2.5,p[1]+2.36,1.3,1.1,.1,S.winMat);});
 [[18,16],[21,15],[19.5,13]].forEach(function(p,i){
  bx(g,p[0],.8+i*.1,p[1],2.2,1.6,2.2,
   i%2?canvas:wood,0);});
 for(var li=0;li<9;li++){
  bx(g,-60+li*15,2.2,11.8,.16,4.4,.16,iron);
  bx(g,-60+li*15,4.65,11.8,.42,.55,.42,S.winMat);
  bx(g,-60+li*15,5.02,11.8,.56,.12,.56,iron);}
 for(var ri=0;ri<26;ri++)
  bx(g,-70+ri*5.6,1.1,-13.5-(ri%3),.14,2.2,.14,
   ri%2?olive:grass,(ri%5)*.12);
 S.lampMat=mat("r98l_lamp","#e8a08a","#000000");
 bx(g,68,6,-30,.18,12,.18,steel);
 bx(g,68,12.5,-30,.75,.75,.75,S.lampMat);
 bx(g,68,13.05,-30,.95,.14,.95,iron);
 g.position.set(-288,0,-204);g.rotation.y=.35;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r98kit",scene);
 g.parent=truck;
 var steel=mat("r98t_steel","#454e4a"),
  iron=mat("r98t_iron","#2e3436"),
  olive=mat("r98t_olive","#596348"),
  amber=mat("r98t_amber","#c8b98a"),
  cream=mat("r98t_cream","#ddd6c2"),
  slate=mat("r98t_slate","#3d5a63"),
  rust=mat("r98t_rust","#9a4a32"),
  canvas=mat("r98t_canvas","#8a7f63"),
  wood=mat("r98t_wood","#7a5c3a");
 /* ch6: sand channels, roof basket, spare carrier */
 var st6=stageNode(g,"r98kit_ch6");
 S.kitLampMat=mat("r98t_lamp","#f2d49a","#000000");
 [-1.02,1.02].forEach(function(x){
  var board=bx(st6,x,1.35,-.4,.1,.62,2.5,amber);
  for(var gi=0;gi<7;gi++)
   bx(st6,x+(x<0?-.07:.07),1.35,-1.45+gi*.35,
    .05,.5,.14,iron);
  segment(st6,[x,1.75,-1.6],[x,1.75,.8],.035,steel);});
 segment(st6,[-.95,.55,1.5],[-.95,2.35,1.5],.09,rust);
 bx(st6,-.95,1.15,1.5,.24,.5,.3,iron);
 bx(st6,-.95,.48,1.5,.4,.12,.5,iron);
 segment(st6,[-.95,2.2,1.5],[-.6,2.75,1.5],.045,steel);
 bx(st6,-.55,2.8,1.5,.14,.2,.14,iron);
 var spare=cy(st6,0,1.35,-3.15,1.25,.42,iron,16);
 spare.rotation.x=Math.PI/2;
 var hub=cy(st6,0,1.35,-3.4,.55,.12,steel,12);
 hub.rotation.x=Math.PI/2;
 segment(st6,[-.6,.75,-2.8],[0,1.3,-3.1],.06,steel);
 segment(st6,[.6,.75,-2.8],[0,1.3,-3.1],.06,steel);
 bx(st6,.62,2.15,-2.5,.7,.6,.9,olive);
 bx(st6,-.62,2.15,-2.5,.7,.6,.9,canvas);
 S.kitStages[6]=st6;
 /* ch7: aux lamps, skid plates, roof beacon, mud flaps */
 var st7=stageNode(g,"r98kit_ch7");
 segment(st7,[.98,.95,1.35],[.98,2.75,1.35],.11,iron);
 segment(st7,[.98,2.75,1.35],[.98,2.95,1.75],.11,iron);
 bx(st7,.98,2.98,1.88,.3,.3,.34,iron);
 bx(st7,.98,2.98,2.06,.24,.22,.05,slate);
 [-.35,.55,1.45].forEach(function(z){
  bx(st7,.98,1.35,z,.08,.3,.08,steel);});
 [-1.05,1.05].forEach(function(x){
  segment(st7,[x,.48,-1.9],[x,.48,1.9],.09,steel);
  [-1.4,0,1.4].forEach(function(z){
   segment(st7,[x,.48,z],[x*.82,.62,z],.05,iron);});
  bx(st7,x,.45,-2.55,.5,.8,.08,iron);
  bx(st7,x,.82,-2.55,.54,.14,.1,amber);});
 bx(st7,0,2.62,.2,.34,.3,.34,S.kitLampMat);
 bx(st7,0,2.42,.2,.44,.12,.44,iron);
 segment(st7,[-.8,2.5,-2.6],[.8,2.5,-2.6],.02,iron);
 for(var fj=0;fj<5;fj++)
  bx(st7,-.64+fj*.32,2.28,-2.6,.24,.4,.03,
   fj%2?amber:cream,fj*.3);
 bx(st7,-.5,1.02,1.55,.65,.55,.8,wood);
 bx(st7,.5,1.02,1.55,.65,.55,.8,slate);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,channels:false,aux:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  channels:chapter>=6,aux:chapter>=7,
  chapter:chapter};}
function mineReadout(type,dist){
 if(type!=="mine")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=6?"close":dist<=14?"good":"far";
 var text=band==="close"?
  "mine · "+Math.round(dist)+
   "m from the core, too close, the blast will chew your own wall":
  band==="good"?
  "mine · "+Math.round(dist)+
   "m from the core, right in the lane, clear of your walls":
  "mine · "+Math.round(dist)+
   "m from the core, far out, they may never step on it";
 return {band:band,dist:Math.round(dist),text:text};}
function mineEl(){
 var el=document.getElementById("r98mine");
 if(!el){el=document.createElement("div");
  el.id="r98mine";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function mineTick(){
 var el=mineEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.mine&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=mineReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Mine</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastMineHTML){
  el.innerHTML=html;S.lastMineHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+164,PL.z-34);
  var cy2=dy>190;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x+288,PL.z+204);
  var ct=dt>520;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+164,PL.z-34);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("hitmetal",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x+288,PL.z+204);
 if(dt<120&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("creak",clamp(.18-dt*.0012,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)mineTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF97&&
      DF97.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF98B={refreshYard:refreshYard,
 cratesFor:cratesFor,refreshKit:refreshKit,
 mineReadout:mineReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","mine","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,cratesOn:S.cratesOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 98 wiring: panel section, R98 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF98A?DF98A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF98B?DF98B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~","~R97~","~R98~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R98~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(!S.saveWrapped)wrapSave();}catch(e){}
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"98' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>TENTH MORNING · ORDNANCE DEPOT "+
  "· DRY DOCK · ROUND 98</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Tenth-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" tenth mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-ten checkpoint "+
  (a.tenDay?"ON":"OFF")+" · "+
  (a.tenSaves||0)+" saved, first light of day 10"+
  (a.tenPending?", one pending":"")+"<br>"+
  "Laptop thermal guard "+
  (a.thermalGuard?"ON":"OFF")+
  " · "+(a.thermalSaves||0)+" thermal checkpoints"+
  (a.avgMs?", frames averaging "+a.avgMs+"ms":"")+
  (a.lastThermalText?"<br>"+esc(a.lastThermalText):"")+
  "<br>Ordnance depot chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.cratesOn||0)+
  "/12 ammo crate stacks (stored ammo)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Dry dock far horizon · "+
  (b.landParts||0)+" parts, dock gates, three "+
  "hulls on blocks, beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, sand channels and roof basket at chapter 6, "+
  "aux lamps and skid plates at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Mine whisper "+(a.mine?"ON":"OFF")+
  " while placing mines<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r98='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r98='tenDay'>Day-ten checkpoint "+
  (a.tenDay?"off":"on")+"</button>"+
  "<button data-r98='thermalGuard'>Thermal guard "+
  (a.thermalGuard?"off":"on")+"</button>"+
  "<button data-r98='sounds'>Depot sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r98='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r98='mine'>Mine whisper "+
  (a.mine?"off":"on")+"</button>"+
  "<button data-r98='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r98='copyreport'>Copy round 98 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r98]").forEach(
  function(btn){var act=btn.getAttribute("data-r98");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF98A)DF98A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF98A)DF98A.setPrefs(next);
    if(window.DF98B)DF98B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"98"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"98");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  tenDay:!!a.tenDay,
  thermalGuard:!!a.thermalGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  mine:!!a.mine,kitOn:!!a.kitOn,
  tenSaves:a.tenSaves||0,
  morningShown:a.morningShown||0,
  thermalSaves:a.thermalSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF98A)DF98A.setPrefs(data);
 if(window.DF98B)DF98B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF97&&DF97.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R98~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R98~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 98 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF97&&
      DF97.state().ready&&window.DF98A&&window.DF98B&&
      DF98B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF98A)DF98A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest98/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("tenth-morning-plate",function(){
  var pantry=DF98A.morningDecision(10,"day",20,20,20,30,
   true,false);
  var barrels=DF98A.morningDecision(10,"day",20,200,2,30,
   true,false);
  var grid=DF98A.morningDecision(10,"day",20,200,20,2,
   true,false);
  var deep=DF98A.morningDecision(10,"day",20,200,20,30,
   true,false);
  var late=DF98A.morningDecision(10,"day",140,200,20,30,
   true,false);
  var day8=DF98A.morningDecision(9,"day",20,200,20,30,
   true,false);
  var night=DF98A.morningDecision(10,"night",20,200,20,30,
   true,false);
  return pantry.show&&barrels.show&&grid.show&&
   deep.show&&
   pantry.title.indexOf("Magazines")>=0&&
   barrels.title.indexOf("Steel")>=0&&
   grid.title.indexOf("Components")>=0&&
   !late.show&&!day8.show&&!night.show?
   "Day 10 morning only, ammo, steel and components "+
   "read in the title, then it leaves":false;});
 step("day-ten-checkpoint",function(){
  var dawn=DF98A.tenDecision(10,"day",false,true,
   false,false);
  var again=DF98A.tenDecision(10,"day",true,true,
   false,false);
  var before=DF98A.tenDecision(9,"day",false,true,
   false,false);
  var night=DF98A.tenDecision(10,"night",false,true,
   false,false);
  var busy=DF98A.tenDecision(10,"day",false,true,
   false,true);
  var susp=DF98A.tenDecision(10,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 10, "+
   "busy and suspended postpone":false;});
 step("laptop-thermal-guard",function(){
  var cool=DF98A.thermalDecision(16.7,5,true,false,
   false,true,9999);
  var spike=DF98A.thermalDecision(34,1,true,false,
   false,true,9999);
  var hot=DF98A.thermalDecision(34,3,true,false,
   false,true,9999);
  var busy=DF98A.thermalDecision(34,3,true,false,
   true,true,9999);
  var susp=DF98A.thermalDecision(34,3,true,true,
   false,true,9999);
  var recent=DF98A.thermalDecision(34,3,true,false,
   false,true,60);
  var off=DF98A.thermalDecision(34,3,true,false,
   false,false,9999);
  return !cool.save&&!spike.save&&hot.save&&
   hot.ms===34&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save?
   "checkpoints after sustained 26ms+ frames, "+
   "busy and suspended postpone":false;});
 step("ordnance-depot",function(){
  var f1=DF98B.refreshYard(0,1);
  var f3=DF98B.refreshYard(92,3);
  var f5=DF98B.refreshYard(320,5);
  DF98B.refreshYard();
  var b=DF98B.state();
  return b.yard&&f5.parts>=110&&
   f1.crates===0&&f3.crates===6&&f5.crates===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, ammo crates "+
   "track stored ammo 0/6/12, chapters 2-5 add stages":
   false;});
 step("dry-dock",function(){
  var b=DF98B.state();
  return b.land&&b.landParts>=180?
   b.landParts+" parts far horizon, dock "+
   "gates, three hulls on blocks, bridge":false;});
 step("truck-kit",function(){
  var t1=DF98B.refreshKit(1);
  var t6=DF98B.refreshKit(6);
  var t7=DF98B.refreshKit(7);
  DF98B.refreshKit();
  var b=DF98B.state();
  return b.kit&&b.kitParts>=45&&
   !t1.channels&&t6.channels&&!t6.aux&&t7.aux&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; sand channels "+
   "and roof basket at chapter 6, aux lamps and skid plates at 7":false;});
 step("mine-whisper",function(){
  var close=DF98B.mineReadout("mine",4);
  var good=DF98B.mineReadout("mine",10);
  var far=DF98B.mineReadout("mine",22);
  var wall=DF98B.mineReadout("wall",10);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r98",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R98 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r98proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 98 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 98\n"+JSON.stringify(DF98.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF98={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   tenSaves:a.tenSaves,
   thermalSaves:a.thermalSaves,
   avgMs:a.avgMs,
   lastThermalText:a.lastThermalText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,cratesOn:b.cratesOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 99: eleventh-morning plate, day-eleven checkpoint
   autosave, laptop heap guard. DF99A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 elevenDay:true,heapGuard:true,sounds:true,
 beacon:true,turret:true,kitOn:true,
 elevenSaves:0,morningShown:0,heapSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,elevenDone:false,pendingAt:0,
 heapPendingAt:0,lastHeapAt:0,lastHeapCheckAt:0,
 heapRatio:0,lastHeapText:"",lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r99")||"null");
 if(p){["morning","elevenDay","heapGuard","sounds",
  "beacon","turret","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["elevenSaves","morningShown","heapSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.elevenSaves>0)S.elevenDone=true;}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r99",JSON.stringify({
  morning:S.morning,elevenDay:S.elevenDay,
  heapGuard:S.heapGuard,sounds:S.sounds,
  beacon:S.beacon,turret:S.turret,
  kitOn:S.kitOn,elevenSaves:S.elevenSaves,
  morningShown:S.morningShown,
  heapSaves:S.heapSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF99&&
 DF99.refreshSections)DF99.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== eleventh morning: the long haul, stores check ===== */
function morningDecision(day,phase,elapsed,food,water,
 meds,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==11)return {show:false,reason:"eleventh morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 food=Math.max(0,Number(food)||0);
 water=Math.max(0,Number(water)||0);
 meds=Math.max(0,Number(meds)||0);
 var title,text;
 if(food<24){
  title="Pantry thin · hunt and harvest today";
  text="Eleven days in, hunger is the quiet killer. "+
   "Run the smokehouse, gardens and traps today; "+
   "a fed crew holds a wall a starving one cannot.";}
 else if(water<18){
  title="Canteens low · water before walls";
  text="Stored water is short. Fill every collector, "+
   "sweep the pump house and carry back full; "+
   "thirst ends runs faster than teeth do.";}
 else if(meds<6){
  title="Medkit bare · dressings run out first";
  text="Bandages and medicine are nearly gone. "+
   "Sweep the clinic and tannery, craft dressings, "+
   "and keep a reserve for the next bad night.";}
 else{
  title="Stores deep · spend day eleven getting unfair";
  text="Food, water and medicine all hold. "+
   "Layer the lanes, sight the turrets, and make "+
   "the horde pay for every metre of yard.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r99morning");
 if(!el){el=document.createElement("div");
  el.id="r99morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.55);"+
   "border-left:3px solid #8da77c;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===11&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("food"),resNow("water"),resNow("meds"),true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#b7cfa4;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Eleventh morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("wind",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-eleven checkpoint: the long haul at dawn ===== */
function elevenDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==11)
  return {save:false,reason:"eleventh morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-eleven checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"eleven days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function elevenTick(){
 if(!(window.G&&G.playing))return;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=elevenDecision(G.day,G.phase,S.elevenDone,
  true,suspended,busy);
 if(!S.elevenDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=elevenDecision(G.day,G.phase,S.elevenDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-eleven")!==false)}catch(e){}
   if(ok){S.elevenSaves++;S.elevenDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop heap guard: memory pressure, checkpoint ===== */
function heapDecision(usedMB,limitMB,playing,suspended,
 busy,enabled,sinceLastSec){
 usedMB=Math.max(0,Number(usedMB)||0);
 limitMB=Math.max(0,Number(limitMB)||0);
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(limitMB<=0)return {save:false,
  reason:"browser does not report heap size"};
 var ratio=usedMB/limitMB;
 if(ratio<.85)return {save:false,ratio:ratio,
  reason:"heap at "+Math.round(ratio*100)+
   "% of its limit, laptop coping"};
 if(sinceLastSec<1800)return {save:false,ratio:ratio,
  reason:"heap checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,ratio:ratio,
  reason:"heap checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,ratio:ratio,
  reason:"heap checkpoint postponed, sheet or modal open"};
 return {save:true,ratio:ratio,
  reason:"heap at "+Math.round(ratio*100)+
   "% of its limit, checkpoint saved before the tab stutters"};}
function heapTick(){
 var now=Date.now();
 if(S.heapPendingAt&&now>=S.heapPendingAt){
  var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
  var mem=(window.performance&&performance.memory)||null;
  var d=heapDecision(
   mem?mem.usedJSHeapSize/1048576:0,
   mem?mem.jsHeapSizeLimit/1048576:0,
   !!(window.G&&G.playing),suspendedNow(),busy,
   S.heapGuard,(now-S.lastHeapAt)/1000);
  if(d.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("heap")!==false)}catch(e){}
   if(ok){S.heapSaves++;S.heapPendingAt=0;
    S.lastHeapAt=now;S.lastHeapText=d.reason;
    playSample("static",.12);storePrefs();
    refreshSections();
    if(window.toast)toast(
     "<b>Memory tight.</b><br>"+esc(d.reason)+
     ". A reload after this checkpoint will run lighter.",6200);}
   else S.heapPendingAt=now+8000;}
  else if(d.postpone)S.heapPendingAt=now+3000;
  else S.heapPendingAt=0;
  return;}
 if(!S.heapGuard||!(window.G&&G.playing)||
  document.hidden)return;
 if(now-S.lastHeapCheckAt<10000)return;
 S.lastHeapCheckAt=now;
 var mem2=(window.performance&&performance.memory)||null;
 if(!mem2)return;
 var d2=heapDecision(mem2.usedJSHeapSize/1048576,
  mem2.jsHeapSizeLimit/1048576,true,suspendedNow(),
  !!(G.sheetOpen||G.modalOpen),S.heapGuard,
  (now-S.lastHeapAt)/1000);
 S.heapRatio=d2.ratio||0;
 if(d2.save||d2.postpone)S.heapPendingAt=now+800;}
function copyReport(){
 var a=window.DF99A?DF99A.state():{};
 var b=window.DF99B?DF99B.state():{};
 var text="Dead Frequency round 99 report\n"+
  "Eleventh-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" eleventh mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-eleven checkpoints saved: "+
  (a.elevenSaves||0)+" (once, first light of day 11)"+
  "\nLaptop heap guard "+
  (a.heapGuard?"on":"off")+", "+(a.heapSaves||0)+
  " heap checkpoints"+
  (a.lastHeapText?" ("+a.lastHeapText+")":"")+
  "\nChapter tannery chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.bundlesOn||0)+
  "/12 hide bundle stacks (stored medicine)"+
  "\nGrain elevator parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", expedition rack at chapter 6, "+
  "camp lights and pennants at 7"+
  "\nTurret whisper while placing turrets"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 99 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();elevenTick();heapTick();}
window.DF99A={morningDecision:morningDecision,
 elevenDecision:elevenDecision,
 heapDecision:heapDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","elevenDay","heapGuard","sounds",
   "beacon","turret","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["elevenSaves","morningShown","heapSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.elevenSaves>0)S.elevenDone=true;
  if(!S.morning){var el=document.getElementById(
   "r99morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  elevenDay:S.elevenDay,heapGuard:S.heapGuard,
  sounds:S.sounds,beacon:S.beacon,
  turret:S.turret,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  elevenSaves:S.elevenSaves,
  elevenPending:!!S.pendingAt,
  heapSaves:S.heapSaves,
  heapPending:!!S.heapPendingAt,
  heapRatio:Math.round(S.heapRatio*100)/100,
  lastHeapText:S.lastHeapText||null,
  errors:S.errors};}};
})();
;
/* Round 99 continued: chapter tannery, grain elevator,
   truck expedition kit, turret whisper. DF99B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 turret:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,bundles:[],bundlesOn:-1,
 signMat:null,beaconMat:null,glowMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastTurretHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r99")||"null");
 if(p)["sounds","beacon","turret","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r99bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r99cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r99moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function bundleStack(parent,x,z,hide,tan,cream,iron,seed){
 var n=stageNode(parent,"r99bundles");
 n.position.set(x,0,z);n.rotation.y=seed*.05;
 bx(n,0,.09,0,1.9,.18,1.3,iron);
 for(var r=0;r<3;r++)
  bx(n,(r%2?.08:-.08),.42+r*.44,0,1.6,.4,1.05,
   r%3===0?cream:r%2?tan:hide,(r-1)*.06);
 bx(n,0,1.78,0,1.7,.08,1.15,iron);
 [-.55,.55].forEach(function(o){
  bx(n,o,.95,0,.09,1.7,1.12,iron);});
 return n;}
function bundlesFor(meds){var n=Number(meds)||0;
 return n>=60?12:n>=48?11:n>=40?10:n>=33?9:
  n>=27?8:n>=22?7:n>=17?6:n>=13?5:
  n>=9?4:n>=6?3:n>=3?2:n>=1?1:0;}
function vat(parent,x,z,scale,wood,darkWood,liquor,iron){
 var n=stageNode(parent,"r99vat");
 n.position.set(x,0,z);n.scaling.setAll(scale);
 cy(n,0,.85,0,2.3,1.7,wood,16,2.5);
 cy(n,0,1.74,0,2.34,.1,liquor,16);
 [.35,.9,1.45].forEach(function(y){
  cy(n,0,y,0,2.42,.12,iron,16);});
 for(var i=0;i<6;i++){
  var a=i/6*Math.PI*2;
  bx(n,Math.cos(a)*1.18,.85,Math.sin(a)*1.18,
   .12,1.7,.12,darkWood,a);}
 segment(n,[-.8,1.8,0],[.9,2.5,.4],.07,darkWood);
 bx(n,1,2.55,.45,.5,.65,.06,liquor,.4);
 return n;}
function hideRack(parent,x,z,ry,wood,hide,tan,cream){
 var n=stageNode(parent,"r99rack");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 [-1.7,1.7].forEach(function(o){
  bx(n,o,1.5,0,.14,3,.14,wood);
  bx(n,o,.12,.45,.14,.24,1.1,wood);});
 bx(n,0,2.95,0,3.7,.12,.12,wood);
 bx(n,0,.55,0,3.7,.1,.1,wood);
 for(var i=0;i<4;i++)
  bx(n,-1.28+i*.85,1.95,(i%2?.05:-.05),.72,1.9,.05,
   i%3===0?cream:i%2?tan:hide,(i-1.5)*.05);
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r99yard",scene);
 var wood=mat("r99y_wood","#7a5c3a"),
  darkWood=mat("r99y_dwood","#54402a"),
  steel=mat("r99y_steel","#6a7370"),
  iron=mat("r99y_iron","#2e3436"),
  olive=mat("r99y_olive","#596348"),
  sage=mat("r99y_sage","#8da77c"),
  cream=mat("r99y_cream","#e3dcc4"),
  hide=mat("r99y_hide","#9a6b45"),
  tan=mat("r99y_tan","#b98a5a"),
  liquor=mat("r99y_liquor","#5d4a2e"),
  brick=mat("r99y_brick","#6b4a3a"),
  canvas=mat("r99y_canvas","#6d7256"),
  gravel=mat("r99y_gravel","#6b6a60");
 S.glowMat=mat("r99y_glow","#e8a05a","#000000");
 bx(g,0,.07,0,18,.14,13,gravel);
 /* tannery shed: brick walls, open front, shallow roof */
 bx(g,0,2.7,-5.6,11,5.4,.3,brick);
 [-5.4,5.4].forEach(function(x){
  bx(g,x,2.7,-2.6,.3,5.4,6.2,brick);});
 [-3.6,0,3.6].forEach(function(x,i){
  var roof=bx(g,x,6.1,-2.6,3.8,.16,7.2,
   i%2?darkWood:iron);
  roof.rotation.z=.14;
  bx(g,x+1.75,6.55,-2.6,.14,1.1,7.2,S.glowMat);});
 bx(g,0,5.5,.4,11.2,.5,.3,darkWood);
 [-5.4,-2.7,0,2.7,5.4].forEach(function(x){
  bx(g,x,2.75,.4,.28,5.5,.28,darkWood);});
 [-3.4,3.4].forEach(function(x){
  bx(g,x,3.8,-5.42,1.5,1.3,.1,S.glowMat);
  bx(g,x,3.8,-5.36,.09,1.3,.06,iron);});
 bx(g,0,4.95,-5.42,4.6,.55,.1,cream);
 vat(g,-2.6,-2.9,1,wood,darkWood,liquor,iron);
 vat(g,.6,-3.4,.78,wood,darkWood,liquor,iron);
 hideRack(g,3.9,-2.4,.12,wood,hide,tan,cream);
 /* scraping beams, salt sacks, work table */
 [-4.6,-3.4].forEach(function(x,i){
  var beam=bx(g,x,.95,1.2,.5,.18,2.6,wood);
  beam.rotation.x=.5;
  bx(g,x,1.28,.62,.62,1.1,.06,i?tan:hide);
  bx(g,x,.45,2.1,.16,.9,.16,darkWood);});
 bx(g,5.6,.95,-4.9,2.4,.16,1.1,wood);
 [-.9,.9].forEach(function(o){
  bx(g,5.6+o,.48,-4.9,.16,.95,.95,darkWood);});
 for(var pj=0;pj<5;pj++)
  cy(g,4.8+pj*.4,1.3,-4.9,.28,.5,
   pj%2?cream:sage,10);
 [[-7.4,-3.6],[-7.4,-1.2],[7.4,-3.4]].forEach(
  function(p,i){
   bx(g,p[0],.55,p[1],1.5,1.1,1.5,i%2?canvas:wood,i*.15);
   bx(g,p[0],1.35,p[1],1.2,.5,1.2,cream,-i*.1);});
 [[-7.6,1.8],[7.6,1.6]].forEach(function(p,i){
  cy(g,p[0],.72,p[1],1.05,1.44,i?tan:olive,12);
  cy(g,p[0],1.48,p[1],1.1,.1,iron,12);});
 S.bundles=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.bundles.push(bundleStack(g,-6.6+col*2.65,
   3.4+row*2.2,hide,tan,cream,iron,bi));}
 /* ch2: second vat row, lime pit, drying lines */
 var st2=stageNode(g,"r99yard_ch2");
 vat(st2,-4.9,-.6,.66,wood,darkWood,liquor,iron);
 bx(st2,7.4,.4,-.8,2.2,.8,2.6,cream);
 bx(st2,7.4,.86,-.8,1.9,.12,2.3,sage);
 [-.8,.8].forEach(function(o){
  bx(st2,7.4+o,.95,-.8,.14,.5,2.6,darkWood);});
 segment(st2,[-8.2,4.6,5.8],[8.2,4.6,5.8],.03,iron);
 for(var li=0;li<7;li++)
  bx(st2,-6.3+li*2.1,3.75,5.8,.95,1.6,.05,
   li%3===0?cream:li%2?tan:hide,(li-3)*.04);
 [-8.2,8.2].forEach(function(x){
  bx(st2,x,2.3,5.8,.16,4.6,.16,darkWood);});
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, shelf of jars, hand truck */
 var st3=stageNode(g,"r99yard_ch3");
 bx(st3,-8.2,2.5,5.6,.16,5,.16,darkWood);
 S.signMat=mat("r99y_sign","#f2d49a","#000000");
 bx(st3,-8.2,4.55,5.6,.1,1.05,3.4,S.signMat);
 bx(st3,-8.12,4.55,5.6,.04,.55,2.4,hide);
 bx(st3,-8.2,5.16,5.6,.2,.12,3.6,iron);
 [[-8.2,-5.6],[8.2,5.6]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,-4.4,1.5,-5.15,3.6,.14,.7,wood);
 bx(st3,-4.4,2.3,-5.15,3.6,.14,.7,wood);
 for(var sj=0;sj<7;sj++){
  cy(st3,-5.9+sj*.5,1.85,-5.15,.3,.55,
   sj%3===0?sage:sj%3===1?tan:cream,10);
  cy(st3,-5.9+sj*.5,2.62,-5.15,.28,.5,
   sj%2?cream:sage,10);}
 segment(st3,[6.4,.2,2.2],[6.4,1.7,2.9],.06,steel);
 bx(st3,6.4,.85,2.55,.8,.1,.9,iron);
 [-.35,.35].forEach(function(o){
  var wheel=cy(st3,6.4+o,.3,2.25,.6,.14,iron,12);
  wheel.rotation.z=Math.PI/2;});
 bx(st3,6.4,1.15,2.6,.7,.55,.7,olive);
 segment(st3,[-8.2,4.9,5.6],[8.2,4.1,5.6],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st3,-5.8+fj*2.2,4.72-fj*.11,5.6,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: bark mill, water tank, drum tumbler, pallets */
 var st4=stageNode(g,"r99yard_ch4");
 cy(st4,7.6,4.4,-4.6,1.3,8.8,brick,14,1);
 cy(st4,7.6,9.05,-4.6,1.45,.5,iron,14);
 bx(st4,6.2,1.4,-4.6,1.8,2.8,2.2,tan);
 segment(st4,[6.2,2.6,-4.6],[7.2,3.4,-4.6],.12,iron);
 cy(st4,-7.7,3.4,-4.9,2.1,3.4,steel,14);
 cy(st4,-7.7,5.3,-4.9,2.2,.45,hide,14,.5);
 [-.8,.8].forEach(function(o){
  bx(st4,-7.7+o,.85,-4.9,.18,1.7,.18,iron);});
 var drum=cy(st4,6.4,1.5,4.6,1.9,2.4,wood,14);
 drum.rotation.z=Math.PI/2;
 [-1.05,1.05].forEach(function(o){
  bx(st4,6.4+o,.75,4.6,.18,1.5,.18,iron);});
 var wheel3=cy(st4,7.75,1.5,4.6,1.1,.16,iron,14);
 wheel3.rotation.z=Math.PI/2;
 [[-6.8,5.9],[-4.9,5.9]].forEach(function(p){
  bx(st4,p[0],.14,p[1],1.7,.28,1.4,wood);
  bx(st4,p[0],.75,p[1],1.4,.95,1.15,canvas);});
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, loading dock, scale */
 var st5=stageNode(g,"r99yard_ch5");
 bx(st5,8.2,3.1,-5.8,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r99y_beacon","#f2d49a","#000000");
 bx(st5,8.2,6.55,-5.8,.55,.7,.55,S.beaconMat);
 bx(st5,8.2,7,-5.8,.72,.14,.72,iron);
 segment(st5,[-8.2,5,5.6],[8.2,6.2,-5.8],.03,iron);
 for(var bj=0;bj<7;bj++)
  bx(st5,-5.6+bj*2.25,5.28+bj*.15,4-bj*1.4,
   .5,.66,.035,bj%2?tan:cream,bj*.35);
 bx(st5,0,.55,6.3,7,.5,1.8,wood);
 [-3,-1,1,3].forEach(function(x){
  bx(st5,x,.28,6.3,.24,.56,1.6,darkWood);});
 bx(st5,-4.6,1,6.3,1.2,.9,1.1,canvas);
 cy(st5,4.6,1.25,6.3,.85,1.1,cream,12);
 bx(st5,-8.2,.5,1.6,1.6,1,1.6,iron);
 bx(st5,-8.2,1.9,1.6,.16,1.9,.16,steel);
 bx(st5,-8.2,2.95,1.6,.8,.55,.1,cream);
 S.yardStages[5]=st5;
 g.position.set(-180,0,-64);g.rotation.y=-.45;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceMeds,forceChapter){
 if(!S.yard)return {parts:0,bundles:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var meds=forceMeds!=null?forceMeds:resNow("meds");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var bundles=bundlesFor(meds);
 S.bundles.forEach(function(b,i){
  b.setEnabled(i<bundles)});
 S.yardChapter=chapter;S.bundlesOn=bundles;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,bundles:bundles,
  chapter:chapter};}
function silo(parent,x,z,h,conc,iron,cream){
 var n=stageNode(parent,"r99silo");
 n.position.set(x,0,z);
 cy(n,0,h/2,0,7,h,conc,18);
 cy(n,0,h+.9,0,7.3,1.8,iron,18,1.2);
 cy(n,0,h*.55,0,7.15,.5,iron,18);
 for(var i=0;i<4;i++)
  bx(n,0,4+i*(h/4.4),3.56,.9,1.3,.1,cream);
 segment(n,[2.6,0,2.6],[2.6,h,2.6],.14,iron);
 for(var r=0;r<9;r++)
  bx(n,2.6,2+r*(h/9.5),2.6,.7,.09,.09,iron);
 return n;}
function hopperCar(parent,x,z,body,iron,cream,ry){
 var n=stageNode(parent,"r99hopper");
 n.position.set(x,0,z);if(ry)n.rotation.y=ry;
 bx(n,0,2.3,0,3.2,2.6,13,body);
 bx(n,0,3.75,0,3.35,.3,13.2,iron);
 for(var i=0;i<5;i++)
  bx(n,1.63,2.3,-5+i*2.5,.06,2.2,.5,cream);
 [-4.6,4.6].forEach(function(o){
  bx(n,0,.85,o,2.7,.7,2.6,iron);
  [-1.1,1.1].forEach(function(s){
   var w=cy(n,s,.55,o,1.1,.24,iron,14);
   w.rotation.z=Math.PI/2;});});
 var chute=cy(n,0,.75,0,1.6,1.5,iron,4,.7);
 chute.rotation.y=Math.PI/4;
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r99land",scene);
 var concrete=mat("r99l_conc","#8b8d84"),
  darkConc=mat("r99l_dconc","#4c4f4a"),
  steel=mat("r99l_steel","#6a7370"),
  iron=mat("r99l_iron","#2e3436"),
  slate=mat("r99l_slate","#3d5a63"),
  olive=mat("r99l_olive","#596348"),
  amber=mat("r99l_amber","#d58b45"),
  rust=mat("r99l_rust","#9a4a32"),
  cream=mat("r99l_cream","#ddd6c2"),
  canvas=mat("r99l_canvas","#8a7f63"),
  grass=mat("r99l_grass","#565a4c"),
  wood=mat("r99l_wood","#7a5c3a"),
  brick=mat("r99l_brick","#7d4636");
 S.winMat=mat("r99l_win","#e8a05a","#000000");
 /* grain elevator: headhouse, silo row, gallery */
 bx(g,0,.4,0,86,.8,34,darkConc);
 bx(g,-26,17,0,13,34,12,concrete);
 var headRoof=bx(g,-26,35.4,0,14,1.2,13,iron);
 headRoof.rotation.z=.1;
 for(var wy=0;wy<6;wy++)for(var wx=0;wx<3;wx++)
  bx(g,-30+wx*4,5+wy*5.2,6.06,1.6,2.2,.1,
   (wx+wy)%3===0?S.winMat:slate);
 bx(g,-26,30,6.08,9,2.4,.12,cream);
 bx(g,-26,30,6.16,7,.9,.06,rust);
 segment(g,[-19,32,0],[24,24,0],1.1,steel);
 segment(g,[-19,30.6,0],[24,22.6,0],.5,iron);
 for(var gi=0;gi<7;gi++)
  bx(g,-14+gi*6,26.4-gi*1.05,.62,1.1,1.3,.08,
   gi%2?S.winMat:slate);
 [-8,0,8,16,24].forEach(function(x,i){
  silo(g,x,-2,24+(i%2)*3,concrete,iron,cream);});
 silo(g,32,-2,20,concrete,iron,cream);
 bx(g,-38,5,4,10,10,14,brick);
 var annexRoof=bx(g,-38,10.7,4,11,.5,15,iron);
 annexRoof.rotation.z=-.12;
 for(var aw=0;aw<4;aw++)
  bx(g,-41+aw*2.2,6,11.06,1.2,1.8,.1,
   aw%2?S.winMat:slate);
 bx(g,-38,2.2,11.06,2.6,4.4,.12,darkConc);
 /* rail siding, hopper cars, loading spouts */
 [-1.1,1.1].forEach(function(o){
  bx(g,0,.28,13+o,96,.16,.22,steel);});
 for(var ti=0;ti<24;ti++)
  bx(g,-46+ti*4,.16,13,1.1,.14,3.2,wood);
 hopperCar(g,-18,13,rust,iron,cream,Math.PI/2);
 hopperCar(g,-2,13,olive,iron,cream,Math.PI/2);
 hopperCar(g,14,13,slate,iron,cream,Math.PI/2);
 [-18,-2,14].forEach(function(x){
  segment(g,[x,13,4],[x,6.5,11],.5,steel);
  cy(g,x,5.8,11.4,1.1,1.6,iron,10,.6);});
 /* yard lamps, fence posts, beacon mast */
 for(var li=0;li<9;li++){
  bx(g,-60+li*15,2.2,19.8,.16,4.4,.16,iron);
  bx(g,-60+li*15,4.65,19.8,.42,.55,.42,S.winMat);
  bx(g,-60+li*15,5.02,19.8,.56,.12,.56,iron);}
 for(var ri=0;ri<26;ri++)
  bx(g,-70+ri*5.6,1.1,-13.5-(ri%3),.14,2.2,.14,
   ri%2?olive:grass,(ri%5)*.12);
 for(var ci=0;ci<8;ci++)
  bx(g,-52+ci*6.5,.7,-10.5,2.4,1.4,1.8,
   ci%2?canvas:wood,ci*.14);
 S.lampMat=mat("r99l_lamp","#e8a08a","#000000");
 bx(g,-26,39.5,0,.18,7,.18,steel);
 bx(g,-26,43.4,0,.75,.75,.75,S.lampMat);
 bx(g,-26,43.95,0,.95,.14,.95,iron);
 g.position.set(312,0,168);g.rotation.y=-.5;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r99kit",scene);
 g.parent=truck;
 var steel=mat("r99t_steel","#454e4a"),
  iron=mat("r99t_iron","#2e3436"),
  olive=mat("r99t_olive","#596348"),
  amber=mat("r99t_amber","#c8b98a"),
  cream=mat("r99t_cream","#ddd6c2"),
  slate=mat("r99t_slate","#3d5a63"),
  rust=mat("r99t_rust","#9a4a32"),
  canvas=mat("r99t_canvas","#8a7f63"),
  wood=mat("r99t_wood","#7a5c3a");
 /* ch6: expedition rack, cargo net, rolled tarp, cans */
 var st6=stageNode(g,"r99kit_ch6");
 S.kitLampMat=mat("r99t_lamp","#f2d49a","#000000");
 [-.92,.92].forEach(function(x){
  segment(st6,[x,2.62,-2.7],[x,2.62,.9],.07,steel);
  [-2.5,-.9,.7].forEach(function(z){
   segment(st6,[x,2.2,z],[x,2.62,z],.05,iron);});});
 [-2.5,-1.7,-.9,-.1,.7].forEach(function(z){
  segment(st6,[-.92,2.64,z],[.92,2.64,z],.045,steel);});
 for(var ni=0;ni<6;ni++)
  segment(st6,[-.85+ni*.34,2.7,-2.6],
   [-.85+ni*.34,2.7,.8],.018,iron);
 for(var nj=0;nj<5;nj++)
  segment(st6,[-.88,2.72,-2.4+nj*.75],
   [.88,2.72,-2.4+nj*.75],.018,iron);
 var tarp=cy(st6,0,2.86,-1.9,.52,1.6,canvas,12);
 tarp.rotation.z=Math.PI/2;
 [-.55,.55].forEach(function(x){
  bx(st6,x,2.86,-1.9,.1,.58,.58,iron);});
 bx(st6,-.45,2.84,-.2,.75,.42,1.1,olive);
 bx(st6,.45,2.84,-.2,.75,.42,1.1,wood);
 [-1.06,1.06].forEach(function(x){
  bx(st6,x,1.05,-2.2,.22,.85,.6,rust);
  bx(st6,x,1.52,-2.2,.24,.1,.4,iron);
  segment(st6,[x*.92,1.45,-2.2],[x,1.45,-2.2],.04,steel);});
 S.kitStages[6]=st6;
 /* ch7: camp lights, ground stakes, pennant string */
 var st7=stageNode(g,"r99kit_ch7");
 [-1.25,1.25].forEach(function(x){
  segment(st7,[x,.1,2.6],[x,2.9,2.6],.05,steel);
  bx(st7,x,3.02,2.6,.3,.36,.3,S.kitLampMat);
  bx(st7,x,3.26,2.6,.42,.1,.42,iron);
  segment(st7,[x,.5,2.6],[x*1.35,.05,3.3],.025,iron);
  bx(st7,x*1.35,.14,3.3,.09,.3,.09,iron);});
 segment(st7,[-1.25,2.95,2.6],[1.25,2.95,2.6],.02,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-1.05+fj*.35,2.72,2.6,.26,.42,.03,
   fj%2?amber:cream,fj*.3);
 [-.8,.8].forEach(function(x){
  bx(st7,x,.62,-2.95,.55,.7,.14,slate);
  bx(st7,x,1.02,-2.95,.6,.12,.18,amber);});
 bx(st7,0,2.78,1.15,.4,.3,.4,S.kitLampMat);
 bx(st7,0,2.58,1.15,.5,.12,.5,iron);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,rack:false,lights:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  rack:chapter>=6,lights:chapter>=7,
  chapter:chapter};}
function turretReadout(type,dist){
 if(type!=="turret")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=5?"close":dist<=16?"good":"far";
 var text=band==="close"?
  "turret · "+Math.round(dist)+
   "m from the core, too close, it will shoot over the lanes it should cover":
  band==="good"?
  "turret · "+Math.round(dist)+
   "m from the core, right in the lane, clear fields of fire":
  "turret · "+Math.round(dist)+
   "m from the core, far out, alone and first to fall";
 return {band:band,dist:Math.round(dist),text:text};}
function turretEl(){
 var el=document.getElementById("r99turret");
 if(!el){el=document.createElement("div");
  el.id="r99turret";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function turretTick(){
 var el=turretEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.turret&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=turretReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#8da77c":
  r.band==="good"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Turret</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastTurretHTML){
  el.innerHTML=html;S.lastTurretHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+180,PL.z+64);
  var cy2=dy>190;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-312,PL.z-168);
  var ct=dt>520;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+180,PL.z+64);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("hitwood",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x-312,PL.z-168);
 if(dt<120&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("wind",clamp(.18-dt*.0012,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)turretTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF98&&
      DF98.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF99B={refreshYard:refreshYard,
 bundlesFor:bundlesFor,refreshKit:refreshKit,
 turretReadout:turretReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","turret","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,bundlesOn:S.bundlesOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 99 wiring: panel section, R99 save trailer, proof. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 saveWrapped:false,tick:0};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function checksum(str){var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36);}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function aState(){try{return window.DF99A?DF99A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF99B?DF99B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~","~R86~",
 "~R87~","~R88~","~R89~","~R90~","~R91~","~R92~",
 "~R93~","~R94~","~R95~","~R96~","~R97~","~R98~",
 "~R99~"];
function auditSaveChain(code){
 code=String(code||"");
 var missing=[],duplicated=[],positions=[];
 EXPECTED.forEach(function(marker){
  var first=code.indexOf(marker);
  var count=code.split(marker).length-1;
  if(first<0)missing.push(marker);
  if(count>1)duplicated.push(marker);
  positions.push(first);});
 var ordered=true,last=-1;
 positions.forEach(function(pos){
  if(pos>=0){if(pos<last)ordered=false;last=pos;}});
 var finalOk=false,tail=code.split("~R99~");
 if(tail.length>1){
  var parts=tail[tail.length-1]
   .replace(/\s+/g,"").split("~");
  finalOk=parts.length>=2&&checksum(parts[0])===parts[1];}
 var ok=code.length>0&&!missing.length&&
  !duplicated.length&&ordered&&finalOk;
 var problems=[];
 if(missing.length)problems.push("missing "+missing.join(" "));
 if(duplicated.length)
  problems.push("duplicated "+duplicated.join(" "));
 if(!ordered)problems.push("markers out of order");
 if(!finalOk)problems.push("final checksum invalid");
 return {ok:ok,length:code.length,
  markers:EXPECTED.length-missing.length,
  expected:EXPECTED.length,missing:missing,
  duplicated:duplicated,ordered:ordered,finalOk:finalOk,
  text:ok?"chain complete, "+EXPECTED.length+
   " trailers in order, final checksum valid":
   problems.join("; ")||"empty code"};}
function sectionHTML(idPrefix){
 var a=aState(),b=bState(),auditText="not ready";
 try{if(!S.saveWrapped)wrapSave();}catch(e){}
 try{if(window.DF&&DF.exportSave)
  auditText=auditSaveChain(DF.exportSave()).text;}
 catch(e){}
 return "<div id='"+idPrefix+"99' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>ELEVENTH MORNING · TANNERY "+
  "· GRAIN ELEVATOR · ROUND 99</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Eleventh-morning plate "+
  (a.morning?"ON":"OFF")+
  " · shown "+(a.morningShown||0)+" eleventh mornings"+
  (a.lastMorningText?" · "+esc(a.lastMorningText):"")+
  (a.morningVisible?", showing now":"")+"<br>"+
  "Day-eleven checkpoint "+
  (a.elevenDay?"ON":"OFF")+" · "+
  (a.elevenSaves||0)+" saved, first light of day 11"+
  (a.elevenPending?", one pending":"")+"<br>"+
  "Laptop heap guard "+
  (a.heapGuard?"ON":"OFF")+
  " · "+(a.heapSaves||0)+" heap checkpoints"+
  (a.heapRatio?", heap at "+
   Math.round(a.heapRatio*100)+"% of limit":"")+
  (a.lastHeapText?"<br>"+esc(a.lastHeapText):"")+
  "<br>Chapter tannery chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.bundlesOn||0)+
  "/12 hide bundle stacks (stored medicine)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Grain elevator far horizon · "+
  (b.landParts||0)+" parts, silo row, hopper cars, "+
  "beacon "+(a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, expedition rack at chapter 6, "+
  "camp lights and pennants at 7, now chapter "+
  Math.max(1,b.kitChapter||1)+"<br>"+
  "Turret whisper "+
  (a.turret?"ON":"OFF")+
  " while placing turrets<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r99='morning'>Morning plate "+
  (a.morning?"off":"on")+"</button>"+
  "<button data-r99='elevenDay'>Day-eleven checkpoint "+
  (a.elevenDay?"off":"on")+"</button>"+
  "<button data-r99='heapGuard'>Heap guard "+
  (a.heapGuard?"off":"on")+"</button>"+
  "<button data-r99='sounds'>Tannery sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r99='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r99='turret'>Turret whisper "+
  (a.turret?"off":"on")+"</button>"+
  "<button data-r99='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r99='copyreport'>Copy round 99 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r99]").forEach(
  function(btn){var act=btn.getAttribute("data-r99");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="copyreport"){
     if(window.DF99A)DF99A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF99A)DF99A.setPrefs(next);
    if(window.DF99B)DF99B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"99"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"99");
   if(old)old.remove();injectInto(c,pair[1]);});}
function watchPanels(){
 var body=document.getElementById("r42panelBody");
 if(body&&!S._panelObs){
  S._panelObs=new MutationObserver(function(){
   injectInto(body,"panel")});
  S._panelObs.observe(body,{childList:true});
  injectInto(body,"panel");}
 var sheet=document.getElementById("sheetBody");
 if(sheet&&!S._sheetObs){
  S._sheetObs=new MutationObserver(function(){
   if(document.getElementById("setQual")||
      document.getElementById("saveCode"))
    injectInto(sheet,"sheet")});
  S._sheetObs.observe(sheet,{childList:true});}}
function trailerData(){var a=aState();
 return {v:1,morning:!!a.morning,
  elevenDay:!!a.elevenDay,
  heapGuard:!!a.heapGuard,
  sounds:!!a.sounds,beacon:!!a.beacon,
  turret:!!a.turret,kitOn:!!a.kitOn,
  elevenSaves:a.elevenSaves||0,
  morningShown:a.morningShown||0,
  heapSaves:a.heapSaves||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF99A)DF99A.setPrefs(data);
 if(window.DF99B)DF99B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF98&&DF98.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R99~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R99~");
  var core=parts[0].replace(/\s+/g,"");
  var ok=origImport(core);if(!ok)return ok;
  if(parts.length>1){
   var tail=parts[1].replace(/\s+/g,"").split("~");
   try{if(tail.length<2||checksum(tail[0])!==tail[1])
     throw Error("trailer checksum");
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    if(!applyTrailer(data))throw Error("trailer version");
   }catch(e){toast("<b>Save repaired.</b><br>Run loaded; "+
     "the Round 99 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF98&&
      DF98.state().ready&&window.DF99A&&window.DF99B&&
      DF99B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF99A)DF99A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest99/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("eleventh-morning-plate",function(){
  var pantry=DF99A.morningDecision(11,"day",20,10,40,20,
   true,false);
  var canteens=DF99A.morningDecision(11,"day",20,60,5,20,
   true,false);
  var medkit=DF99A.morningDecision(11,"day",20,60,40,2,
   true,false);
  var deep=DF99A.morningDecision(11,"day",20,60,40,20,
   true,false);
  var late=DF99A.morningDecision(11,"day",140,60,40,20,
   true,false);
  var day10=DF99A.morningDecision(10,"day",20,60,40,20,
   true,false);
  var night=DF99A.morningDecision(11,"night",20,60,40,20,
   true,false);
  return pantry.show&&canteens.show&&medkit.show&&
   deep.show&&
   pantry.title.indexOf("Pantry")>=0&&
   canteens.title.indexOf("Canteens")>=0&&
   medkit.title.indexOf("Medkit")>=0&&
   !late.show&&!day10.show&&!night.show?
   "Day 11 morning only, food, water and medicine "+
   "read in the title, then it leaves":false;});
 step("day-eleven-checkpoint",function(){
  var dawn=DF99A.elevenDecision(11,"day",false,true,
   false,false);
  var again=DF99A.elevenDecision(11,"day",true,true,
   false,false);
  var before=DF99A.elevenDecision(10,"day",false,true,
   false,false);
  var night=DF99A.elevenDecision(11,"night",false,true,
   false,false);
  var busy=DF99A.elevenDecision(11,"day",false,true,
   false,true);
  var susp=DF99A.elevenDecision(11,"day",false,true,
   true,false);
  return dawn.save&&!again.save&&!before.save&&
   !night.save&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone?
   "once at first light of day 11, "+
   "busy and suspended postpone":false;});
 step("laptop-heap-guard",function(){
  var calm=DF99A.heapDecision(400,1000,true,false,
   false,true,9999);
  var tight=DF99A.heapDecision(900,1000,true,false,
   false,true,9999);
  var busy=DF99A.heapDecision(900,1000,true,false,
   true,true,9999);
  var susp=DF99A.heapDecision(900,1000,true,true,
   false,true,9999);
  var recent=DF99A.heapDecision(900,1000,true,false,
   false,true,60);
  var off=DF99A.heapDecision(900,1000,true,false,
   false,false,9999);
  var unknown=DF99A.heapDecision(900,0,true,false,
   false,true,9999);
  return !calm.save&&tight.save&&
   Math.round(tight.ratio*100)===90&&
   !busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&
   !recent.save&&!off.save&&!unknown.save?
   "checkpoints at 85%+ heap, busy and suspended "+
   "postpone, silent when browser hides heap":false;});
 step("chapter-tannery",function(){
  var f1=DF99B.refreshYard(0,1);
  var f3=DF99B.refreshYard(17,3);
  var f5=DF99B.refreshYard(60,5);
  DF99B.refreshYard();
  var b=DF99B.state();
  return b.yard&&f5.parts>=110&&
   f1.bundles===0&&f3.bundles===6&&f5.bundles===12&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   f5.parts+" parts at full stores, hide bundles "+
   "track stored medicine 0/6/12, chapters 2-5 add stages":
   false;});
 step("grain-elevator",function(){
  var b=DF99B.state();
  return b.land&&b.landParts>=180?
   b.landParts+" parts far horizon, silo row, "+
   "hopper cars, loading gallery":false;});
 step("truck-kit",function(){
  var t1=DF99B.refreshKit(1);
  var t6=DF99B.refreshKit(6);
  var t7=DF99B.refreshKit(7);
  DF99B.refreshKit();
  var b=DF99B.state();
  return b.kit&&b.kitParts>=45&&
   !t1.rack&&t6.rack&&!t6.lights&&t7.lights&&
   t7.parts>t6.parts&&t6.parts>t1.parts?
   b.kitParts+" parts on the truck; expedition rack "+
   "at chapter 6, camp lights and pennants at 7":false;});
 step("turret-whisper",function(){
  var close=DF99B.turretReadout("turret",3);
  var good=DF99B.turretReadout("turret",10);
  var far=DF99B.turretReadout("turret",24);
  var wall=DF99B.turretReadout("wall",10);
  return close.band==="close"&&good.band==="good"&&
   far.band==="far"&&wall===null?
   close.text+" | "+far.text+
   "; silent for other builds":false;});
 step("export-chain-r99",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R99 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r99proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 99 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 99\n"+JSON.stringify(DF99.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF99={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,morning:a.morning,
   morningVisible:a.morningVisible,
   morningShown:a.morningShown,
   elevenSaves:a.elevenSaves,
   heapSaves:a.heapSaves,
   heapRatio:a.heapRatio,
   lastHeapText:a.lastHeapText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,bundlesOn:b.bundlesOn,
   yardCulled:b.yardCulled,
   land:b.land,
   landParts:b.landParts,
   landCulled:b.landCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 100: twelfth-morning plate, day-twelve checkpoint
   autosave, laptop hitch guard. DF100A. */
(function(){
"use strict";
var S={ready:false,errors:0,morning:true,
 twelveDay:true,hitchGuard:true,sounds:true,
 beacon:true,barrel:true,kitOn:true,
 twelveSaves:0,morningShown:0,hitchSaves:0,
 morningSince:0,wasMorning:false,morningVisible:false,
 morningCounted:false,twelveDone:false,pendingAt:0,
 hitchPendingAt:0,lastHitchAt:0,lastTickAt:0,
 lastGapMs:0,lastHitchText:"",lastMorningText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r100")||"null");
 if(p){["morning","twelveDay","hitchGuard","sounds",
  "beacon","barrel","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["twelveSaves","morningShown","hitchSaves"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});
  if(S.twelveSaves>0)S.twelveDone=true;}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r100",JSON.stringify({
  morning:S.morning,twelveDay:S.twelveDay,
  hitchGuard:S.hitchGuard,sounds:S.sounds,
  beacon:S.beacon,barrel:S.barrel,
  kitOn:S.kitOn,twelveSaves:S.twelveSaves,
  morningShown:S.morningShown,
  hitchSaves:S.hitchSaves}))}catch(e){}}
function refreshSections(){try{if(window.DF100&&
 DF100.refreshSections)DF100.refreshSections()}catch(e){}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 return r?Math.max(0,Number(r[k])||0):0;}
/* ===== twelfth morning: ammunition, fuel, steel ===== */
function morningDecision(day,phase,elapsed,ammo,fuel,
 metal,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==12)return {show:false,reason:"twelfth morning only"};
 if(phase!=="day")
  return {show:false,reason:"morning only"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsed>100)
  return {show:false,reason:"morning window closed"};
 ammo=Math.max(0,Number(ammo)||0);
 fuel=Math.max(0,Number(fuel)||0);
 metal=Math.max(0,Number(metal)||0);
 var title,text;
 if(ammo<60){
  title="Magazines light · count every round today";
  text="Twelve days in, ammunition is the budget. "+
   "Sweep the precinct and ordnance depot, craft what "+
   "you can, and let the lanes do the cheap killing.";}
 else if(fuel<8){
  title="Tank near dry · fuel before dark";
  text="Generator and truck are both thirsty. "+
   "Run the fuel farm and distillery today; a dark "+
   "yard at dusk is a yard already lost.";}
 else if(metal<20){
  title="Steel short · patch what you have";
  text="Metal for repairs is running thin. "+
   "Strip the scrapyard and brickyard, mend the "+
   "worst walls first, and stop building wide.";}
 else{
  title="War chest full · make night twelve expensive";
  text="Rounds, fuel and steel all hold. "+
   "Top up the turrets, ring the lanes with barrels, "+
   "and spend the surplus making the horde regret it.";}
 return {show:true,title:title,text:text};}
function morningEl(){
 var el=document.getElementById("r100morning");
 if(!el){el=document.createElement("div");
  el.id="r100morning";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .35s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(212,185,106,.55);"+
   "border-left:3px solid #d4b96a;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function morningTick(){
 var el=morningEl();
 var playing=!!(window.G&&G.playing&&!G.menuOrbit);
 var inMorning=playing&&G.day===12&&G.phase==="day";
 if(inMorning&&!S.wasMorning){
  S.morningSince=Date.now();S.morningCounted=false;}
 S.wasMorning=inMorning;
 if(!playing){el.style.opacity="0";
  S.morningVisible=false;return;}
 var elapsed=S.morningSince?
  (Date.now()-S.morningSince)/1000:999;
 var d=morningDecision(G.day,G.phase,elapsed,
  resNow("ammo"),resNow("fuel"),resNow("metal"),true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.morning||!d.show){el.style.opacity="0";
  S.morningVisible=false;return;}
 var html="<b style='color:#e8d49a;"+
  "letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>Twelfth morning · "+
  esc(d.title)+"</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 if(!S.morningCounted){
  S.morningCounted=true;S.morningShown++;
  S.lastMorningText=d.title;storePrefs();
  playSample("static",.06);}
 el.style.opacity=".94";S.morningVisible=true;}
/* ===== day-twelve checkpoint: a dozen dawns standing ===== */
function twelveDecision(day,phase,already,playing,
 suspended,busy){
 day=Math.max(0,Number(day)||0);
 if(!playing)return {save:false,reason:"not in a run"};
 if(day!==12)
  return {save:false,reason:"twelfth morning only"};
 if(phase!=="day")
  return {save:false,reason:"checkpoint at first light"};
 if(already)return {save:false,
  reason:"day-twelve checkpoint already saved"};
 if(suspended)return {save:false,postpone:true,
  reason:"checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"checkpoint postponed, sheet or modal open"};
 return {save:true,reason:"twelve days standing, "+
  "checkpoint at first light"};}
function suspendedNow(){
 try{return !!(window.DF42&&
  DF42.state().suspended)}catch(e){return false}}
function twelveTick(){
 if(!(window.G&&G.playing))return;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=suspendedNow();
 var now=Date.now();
 var d=twelveDecision(G.day,G.phase,S.twelveDone,
  true,suspended,busy);
 if(!S.twelveDay){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+2500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=twelveDecision(G.day,G.phase,S.twelveDone,
   true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("day-twelve")!==false)}catch(e){}
   if(ok){S.twelveSaves++;S.twelveDone=true;
    S.pendingAt=0;playSample("static",.12);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop hitch guard: a long stall, then a save =====
   The wiring tick runs every 400ms; a gap far beyond that
   while the tab is visible means the main thread stalled
   (thermal throttle, GC pause, driver hiccup). Checkpoint
   once the game is responsive again, at most twice an
   hour, so a struggling laptop never loses the run. */
function hitchDecision(gapMs,playing,suspended,busy,
 enabled,sinceLastSec,hidden){
 gapMs=Math.max(0,Number(gapMs)||0);
 if(!enabled)return {save:false,reason:"guard off"};
 if(!playing)return {save:false,reason:"not in a run"};
 if(hidden)return {save:false,
  reason:"tab hidden, gap is just throttling"};
 if(gapMs<2500)return {save:false,
  reason:"tick gap "+Math.round(gapMs)+
   "ms, laptop keeping up"};
 if(sinceLastSec<1800)return {save:false,
  reason:"hitch checkpoint saved recently"};
 if(suspended)return {save:false,postpone:true,
  reason:"hitch checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"hitch checkpoint postponed, sheet or modal open"};
 return {save:true,
  reason:"game stalled "+(gapMs/1000).toFixed(1)+
   "s, checkpoint saved now that it answers again"};}
function hitchTick(){
 var now=Date.now();
 var gap=S.lastTickAt?now-S.lastTickAt:0;
 S.lastTickAt=now;
 if(S.hitchPendingAt&&now>=S.hitchPendingAt){
  var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
  var d=hitchDecision(3000,!!(window.G&&G.playing),
   suspendedNow(),busy,S.hitchGuard,
   (now-S.lastHitchAt)/1000,document.hidden);
  if(d.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("hitch")!==false)}catch(e){}
   if(ok){S.hitchSaves++;S.hitchPendingAt=0;
    S.lastHitchAt=now;playSample("static",.12);
    storePrefs();refreshSections();
    if(window.toast)toast(
     "<b>Recovered from a stall.</b><br>"+
     esc(S.lastHitchText)+
     ". Checkpoint saved; lowering quality will "+
     "help this laptop.",6200);}
   else S.hitchPendingAt=now+8000;}
  else if(d.postpone)S.hitchPendingAt=now+3000;
  else S.hitchPendingAt=0;
  return;}
 if(!S.hitchGuard||!(window.G&&G.playing))return;
 var d2=hitchDecision(gap,true,suspendedNow(),
  !!(G.sheetOpen||G.modalOpen),S.hitchGuard,
  (now-S.lastHitchAt)/1000,document.hidden);
 if(gap>=2500)S.lastGapMs=gap;
 if(d2.save||d2.postpone){
  S.lastHitchText=d2.reason;
  S.hitchPendingAt=now+800;}}
function copyReport(){
 var a=window.DF100A?DF100A.state():{};
 var b=window.DF100B?DF100B.state():{};
 var text="Dead Frequency round 100 report\n"+
  "Twelfth-morning plate "+
  (a.morning?"on":"off")+", shown "+
  (a.morningShown||0)+" twelfth mornings"+
  (a.lastMorningText?" ("+a.lastMorningText+")":"")+
  "\nDay-twelve checkpoints saved: "+
  (a.twelveSaves||0)+" (once, first light of day 12)"+
  "\nLaptop hitch guard "+
  (a.hitchGuard?"on":"off")+", "+(a.hitchSaves||0)+
  " stall checkpoints"+
  (a.lastHitchText?" ("+a.lastHitchText+")":"")+
  "\nChapter brickyard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.palletsOn||0)+
  "/12 brick pallets (stored scrap)"+
  "\nStone viaduct parts: "+(b.landParts||0)+
  "\nTruck kit parts: "+(b.kitParts||0)+
  ", roof basket at chapter 6, "+
  "marker lamps and flag at 7"+
  "\nBarrel whisper while placing explosive barrels"+
  "\nDeploy bundle prepared for GitHub Pages.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 100 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){morningTick();twelveTick();hitchTick();}
window.DF100A={morningDecision:morningDecision,
 twelveDecision:twelveDecision,
 hitchDecision:hitchDecision,
 copyReport:copyReport,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["morning","twelveDay","hitchGuard","sounds",
   "beacon","barrel","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["twelveSaves","morningShown","hitchSaves"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(S.twelveSaves>0)S.twelveDone=true;
  if(!S.morning){var el=document.getElementById(
   "r100morning");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {morning:S.morning,
  twelveDay:S.twelveDay,hitchGuard:S.hitchGuard,
  sounds:S.sounds,beacon:S.beacon,
  barrel:S.barrel,kitOn:S.kitOn,
  morningVisible:S.morningVisible,
  morningShown:S.morningShown,
  lastMorningText:S.lastMorningText||null,
  twelveSaves:S.twelveSaves,
  twelvePending:!!S.pendingAt,
  hitchSaves:S.hitchSaves,
  hitchPending:!!S.hitchPendingAt,
  lastGapMs:S.lastGapMs,
  lastHitchText:S.lastHitchText||null,
  errors:S.errors};}};
})();
;
/* Round 100 continued: chapter brickyard, stone viaduct,
   truck roof-basket kit, barrel whisper. DF100B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 barrel:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,pallets:[],palletsOn:-1,
 signMat:null,beaconMat:null,glowMat:null,kilnMat:null,
 yardCulled:false,land:null,landParts:0,
 landCulled:false,lampMat:null,winMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitLampMat:null,lastBarrelHTML:"",lastSoundAt:0,
 lastLandAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r100")||"null");
 if(p)["sounds","beacon","barrel","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function esc(s){if(window.DFEscapeHTML)return DFEscapeHTML(s);
 return String(s==null?"":s).replace(/[<>&"']/g,"");}
var audioCache={};
function playSample(name,vol){
 if(!window.G||G.muted||!S.sounds)return false;
 try{var a=audioCache[name];
  if(!a){a=new Audio("assets/audio/"+name+".ogg");
   a.preload="auto";audioCache[name]=a}
  a.volume=clamp((vol==null?.5:vol)*
   (G.volume==null?.8:G.volume),0,1);
  a.currentTime=0;var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;}catch(e){return false}}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function extrasOff(){try{return !!(window.DF54&&
 DF54.state().extrasOff)}catch(e){return false}}
function resNow(k){var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}catch(e){}}
 return r?Math.max(0,Number(r[k])||0):0;}
function isDark(){return !!(window.G&&(G.phase==="dusk"||
 G.phase==="night"));}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r100bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r100cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g,freezeStatic){
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo();
   if(freezeStatic){
    m.doNotSyncBoundingInfo=true;
    if(m.metadata!=="r100moving")
     m.freezeWorldMatrix();}
  }catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function brickPallet(parent,x,z,brick,clay,cream,wood,seed){
 var n=stageNode(parent,"r100pallet");
 n.position.set(x,0,z);n.rotation.y=seed*.04;
 bx(n,0,.1,0,1.9,.2,1.35,wood);
 for(var r=0;r<4;r++)
  for(var c=0;c<3;c++)
   bx(n,-.58+c*.58+(r%2?.07:-.07),.38+r*.34,
    (c%2?.05:-.05),.52,.3,1.12,
    (r+c)%3===0?cream:(r+c)%2?clay:brick);
 bx(n,0,1.82,0,1.8,.09,1.25,wood);
 [-.62,.62].forEach(function(o){
  bx(n,o,.95,0,.08,1.75,1.28,wood);});
 return n;}
function palletsFor(scrap){var n=Number(scrap)||0;
 return n>=90?12:n>=72?11:n>=58?10:n>=46?9:
  n>=36?8:n>=28?7:n>=21?6:n>=15?5:
  n>=10?4:n>=6?3:n>=3?2:n>=1?1:0;}
function kiln(parent,x,z,scale,brick,darkBrick,iron,glow){
 var n=stageNode(parent,"r100kiln");
 n.position.set(x,0,z);n.scaling.setAll(scale);
 cy(n,0,1.7,0,3.6,3.4,brick,16,2.9);
 cy(n,0,3.55,0,3,.35,darkBrick,16,1.4);
 cy(n,0,4.6,0,.85,1.9,darkBrick,12);
 cy(n,0,5.6,0,1,.22,iron,12);
 bx(n,0,.95,1.78,1.15,1.7,.14,iron);
 bx(n,0,.95,1.87,.85,1.35,.06,glow);
 [.5,1.55,2.6].forEach(function(y){
  cy(n,0,y,0,3.72-y*.18,.14,iron,16);});
 for(var i=0;i<8;i++){
  var a=i/8*Math.PI*2;
  bx(n,Math.cos(a)*1.78,1.7,Math.sin(a)*1.78,
   .14,3.3,.14,darkBrick,a);}
 return n;}
function dryingRack(parent,x,z,ry,wood,clay,cream){
 var n=stageNode(parent,"r100drying");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 [-1.9,1.9].forEach(function(o){
  bx(n,o,1.35,0,.14,2.7,.14,wood);
  bx(n,o,.12,.5,.14,.24,1.2,wood);});
 for(var s=0;s<4;s++){
  bx(n,0,.45+s*.68,0,4,.09,.95,wood);
  for(var c=0;c<6;c++)
   bx(n,-1.62+c*.65,.62+s*.68,0,.52,.24,.72,
    (s+c)%3===0?cream:clay);}
 return n;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r100yard",scene);
 var wood=mat("r100y_wood","#7a5c3a"),
  darkWood=mat("r100y_dwood","#54402a"),
  steel=mat("r100y_steel","#6a7370"),
  iron=mat("r100y_iron","#2e3436"),
  olive=mat("r100y_olive","#596348"),
  sage=mat("r100y_sage","#8da77c"),
  cream=mat("r100y_cream","#e3dcc4"),
  brick=mat("r100y_brick","#8a4a38"),
  clay=mat("r100y_clay","#a86a4a"),
  darkBrick=mat("r100y_dbrick","#5d382c"),
  canvas=mat("r100y_canvas","#6d7256"),
  gravel=mat("r100y_gravel","#6b6a60");
 S.glowMat=mat("r100y_glow","#e8a05a","#000000");
 S.kilnMat=mat("r100y_kiln","#e87832","#000000");
 bx(g,0,.07,0,19,.14,14,gravel);
 /* clay shed: open front, corrugated lean-to roof */
 bx(g,-3,2.6,-5.8,12,5.2,.3,darkBrick);
 [-8.9,2.9].forEach(function(x){
  bx(g,x,2.6,-2.9,.3,5.2,6,brick);});
 for(var rp=0;rp<5;rp++){
  var roof=bx(g,-7.6+rp*2.35,5.75,-2.9,2.5,.14,7.4,
   rp%2?iron:steel);
  roof.rotation.z=.13;}
 bx(g,-3,5.05,.25,12.2,.45,.3,darkWood);
 [-8.9,-5.9,-3,-.1,2.9].forEach(function(x){
  bx(g,x,2.55,.25,.28,5.1,.28,darkWood);});
 [-6.4,.4].forEach(function(x){
  bx(g,x,3.7,-5.62,1.5,1.3,.1,S.glowMat);
  bx(g,x,3.7,-5.56,.09,1.3,.06,iron);});
 bx(g,-3,4.75,-5.62,4.8,.55,.1,cream);
 bx(g,-3,4.75,-5.55,3.4,.26,.05,brick);
 kiln(g,6.3,-3.4,1,brick,darkBrick,iron,S.kilnMat);
 dryingRack(g,-6.2,-3,.1,wood,clay,cream);
 dryingRack(g,-1.4,-3.2,-.06,wood,clay,cream);
 /* pug mill, clay heap, wheelbarrows */
 cy(g,3.4,.95,-4.8,1.5,1.9,steel,14,1.1);
 cy(g,3.4,2.05,-4.8,1.15,.3,clay,14);
 bx(g,3.4,.3,-4.8,1.9,.6,1.9,iron);
 segment(g,[3.4,1.7,-4.8],[4.6,2.3,-4.2],.07,iron);
 var heap=cy(g,-7.8,.75,1.4,3.1,1.5,clay,14,.5);
 heap.rotation.y=.4;
 [[-4.6,1.6],[5.2,.8]].forEach(function(p,i){
  bx(g,p[0],.62,p[1],1.15,.42,1.7,i?olive:steel,i*.3);
  var w=cy(g,p[0],.32,p[1]+.95,.64,.14,iron,12);
  w.rotation.z=Math.PI/2;
  segment(g,[p[0]-.4,.75,p[1]-.7],[p[0]-.5,.35,p[1]-1.25],.05,wood);
  segment(g,[p[0]+.4,.75,p[1]-.7],[p[0]+.5,.35,p[1]-1.25],.05,wood);
  bx(g,p[0],.95,p[1],.9,.3,1.3,i?cream:clay,i*.3);});
 [[-8.4,-5.2],[8.6,1.8]].forEach(function(p,i){
  cy(g,p[0],.72,p[1],1.05,1.44,i?brick:olive,12);
  cy(g,p[0],1.48,p[1],1.1,.1,iron,12);});
 S.pallets=[];
 for(var bi=0;bi<12;bi++){
  var col=bi%6,row=Math.floor(bi/6);
  S.pallets.push(brickPallet(g,-7+col*2.8,
   3.6+row*2.3,brick,clay,cream,wood,bi));}
 /* ch2: second kiln, chimney stack, sand bay */
 var st2=stageNode(g,"r100yard_ch2");
 kiln(st2,6.4,2.6,.72,brick,darkBrick,iron,S.kilnMat);
 cy(st2,8.7,4.6,-5.6,1.25,9.2,darkBrick,14,.95);
 cy(st2,8.7,9.35,-5.6,1.4,.35,iron,14);
 [.25,.5,.75].forEach(function(f){
  cy(st2,8.7,9.2*f,-5.6,1.32-f*.3,.16,iron,14);});
 bx(st2,-8.2,.4,-.6,2.1,.8,2.7,cream);
 bx(st2,-8.2,.86,-.6,1.8,.12,2.4,sage);
 [-.75,.75].forEach(function(o){
  bx(st2,-8.2+o,.95,-.6,.14,.5,2.7,darkWood);});
 segment(st2,[-8.6,4.4,6.4],[8.6,4.4,6.4],.03,iron);
 for(var li=0;li<7;li++)
  bx(st2,-6.6+li*2.2,3.62,6.4,.95,1.5,.05,
   li%3===0?cream:li%2?clay:canvas,(li-3)*.04);
 [-8.6,8.6].forEach(function(x){
  bx(st2,x,2.2,6.4,.16,4.4,.16,darkWood);});
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, mould shelf, hand truck */
 var st3=stageNode(g,"r100yard_ch3");
 bx(st3,-8.8,2.5,6.2,.16,5,.16,darkWood);
 S.signMat=mat("r100y_sign","#f2d49a","#000000");
 bx(st3,-8.8,4.55,6.2,.1,1.05,3.4,S.signMat);
 bx(st3,-8.72,4.55,6.2,.04,.55,2.4,brick);
 bx(st3,-8.8,5.16,6.2,.2,.12,3.6,iron);
 [[-8.8,-6.2],[8.8,6.2]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,-4.6,1.5,-5.4,3.8,.14,.7,wood);
 bx(st3,-4.6,2.3,-5.4,3.8,.14,.7,wood);
 for(var sj=0;sj<7;sj++){
  bx(st3,-6.1+sj*.5,1.8,-5.4,.38,.45,.55,
   sj%3===0?clay:sj%3===1?cream:wood);
  bx(st3,-6.1+sj*.5,2.58,-5.4,.36,.42,.52,
   sj%2?cream:clay);}
 segment(st3,[7.8,.2,4.6],[7.8,1.7,5.3],.06,steel);
 bx(st3,7.8,.85,4.95,.8,.1,.9,iron);
 [-.35,.35].forEach(function(o){
  var wheel=cy(st3,7.8+o,.3,4.65,.6,.14,iron,12);
  wheel.rotation.z=Math.PI/2;});
 bx(st3,7.8,1.15,5,.7,.55,.7,brick);
 segment(st3,[-8.8,4.9,6.2],[8.8,4.1,6.2],.03,iron);
 for(var fj=0;fj<7;fj++)
  bx(st3,-6.2+fj*2.3,4.72-fj*.11,6.2,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: extruder line, water tank, conveyor, pallets */
 var st4=stageNode(g,"r100yard_ch4");
 bx(st4,5.8,1.1,-6,4.6,1.5,1.3,steel);
 cy(st4,3.8,1.6,-6,1.15,1.6,clay,12);
 segment(st4,[7.9,1.5,-6],[9.4,2.6,-5.2],.16,iron);
 bx(st4,9.5,2.9,-5.1,.9,.7,.9,brick);
 for(var cv=0;cv<6;cv++)
  bx(st4,4+cv*.72,1.95,-6,.55,.18,.8,
   cv%2?clay:cream);
 cy(st4,-8.5,3.2,-5,2.1,3.2,steel,14);
 cy(st4,-8.5,5.05,-5,2.2,.45,brick,14,.5);
 [-.8,.8].forEach(function(o){
  bx(st4,-8.5+o,.8,-5,.18,1.6,.18,iron);});
 [[-6.9,6.3],[-5,6.3]].forEach(function(p){
  bx(st4,p[0],.14,p[1],1.7,.28,1.4,wood);
  bx(st4,p[0],.75,p[1],1.4,.95,1.15,canvas);});
 S.yardStages[4]=st4;
 /* ch5: beacon post, banner line, loading dock, scale */
 var st5=stageNode(g,"r100yard_ch5");
 bx(st5,8.8,3.1,-6.2,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r100y_beacon","#f2d49a","#000000");
 bx(st5,8.8,6.55,-6.2,.55,.7,.55,S.beaconMat);
 bx(st5,8.8,7,-6.2,.72,.14,.72,iron);
 segment(st5,[-8.8,5,6.2],[8.8,6.2,-6.2],.03,iron);
 for(var bj=0;bj<7;bj++)
  bx(st5,-6+bj*2.35,5.28+bj*.15,4.4-bj*1.5,
   .5,.66,.035,bj%2?clay:cream,bj*.35);
 bx(st5,0,.55,6.8,7.4,.5,1.7,wood);
 [-3.2,-1.1,1.1,3.2].forEach(function(x){
  bx(st5,x,.28,6.8,.24,.56,1.5,darkWood);});
 bx(st5,-4.8,1,6.8,1.2,.9,1.1,brick);
 cy(st5,4.8,1.25,6.8,.85,1.1,cream,12);
 bx(st5,-8.8,.5,2,1.6,1,1.6,iron);
 bx(st5,-8.8,1.9,2,.16,1.9,.16,steel);
 bx(st5,-8.8,2.95,2,.8,.55,.1,cream);
 S.yardStages[5]=st5;
 g.position.set(-96,0,-212);g.rotation.y=.38;
 finish(g,true);S.yard=g;refreshYard();}
function refreshYard(forceScrap,forceChapter){
 if(!S.yard)return {parts:0,pallets:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var scrap=forceScrap!=null?forceScrap:resNow("scrap");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var pallets=palletsFor(scrap);
 S.pallets.forEach(function(b,i){
  b.setEnabled(i<pallets)});
 S.yardChapter=chapter;S.palletsOn=pallets;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,pallets:pallets,
  chapter:chapter};}
function pier(parent,x,stone,darkStone,cream){
 var n=stageNode(parent,"r100pier");
 n.position.set(x,0,0);
 bx(n,0,9,0,3.4,18,7.6,stone);
 bx(n,0,.8,0,4.6,1.6,9,darkStone);
 bx(n,0,17.6,0,4.2,.9,8.6,darkStone);
 for(var i=0;i<5;i++)
  bx(n,0,3.2+i*3.1,3.86,3.5,.32,.1,
   i%2?cream:darkStone);
 [-1.45,1.45].forEach(function(o){
  bx(n,o,9,3.84,.3,16.5,.1,darkStone);});
 return n;}
function wagon(parent,x,body,iron,cream,load){
 var n=stageNode(parent,"r100wagon");
 n.position.set(x,20.1,0);
 bx(n,0,1.55,0,11,2.7,3.1,body);
 bx(n,0,3.05,0,11.2,.3,3.3,iron);
 for(var i=0;i<6;i++)
  bx(n,-4.4+i*1.76,1.55,1.58,.5,2.2,.07,cream);
 bx(n,0,3.45,0,9.6,.55,2.6,load);
 [-3.8,3.8].forEach(function(o){
  bx(n,o,.35,0,2.5,.7,2.6,iron);
  [-1.05,1.05].forEach(function(s){
   var w=cy(n,o+ (s>0?.7:-.7),.32,s*1.05,.95,.22,iron,14);
   w.rotation.x=Math.PI/2;});});
 return n;}
function buildLand(){
 if(S.land||!window.scene)return;
 var g=new BABYLON.TransformNode("r100land",scene);
 var stone=mat("r100l_stone","#8b8578"),
  darkStone=mat("r100l_dstone","#4c4a44"),
  steel=mat("r100l_steel","#6a7370"),
  iron=mat("r100l_iron","#2e3436"),
  slate=mat("r100l_slate","#3d5a63"),
  olive=mat("r100l_olive","#596348"),
  rust=mat("r100l_rust","#9a4a32"),
  cream=mat("r100l_cream","#ddd6c2"),
  canvas=mat("r100l_canvas","#8a7f63"),
  grass=mat("r100l_grass","#565a4c"),
  wood=mat("r100l_wood","#7a5c3a"),
  brick=mat("r100l_brick","#7d4636"),
  water=mat("r100l_water","#2e4a52");
 S.winMat=mat("r100l_win","#e8a05a","#000000");
 /* stone viaduct: nine piers, arched spandrels, deck */
 bx(g,0,.35,0,150,.7,26,grass);
 bx(g,0,.55,10.5,150,.5,7,water);
 for(var pi=0;pi<9;pi++)
  pier(g,-64+pi*16,stone,darkStone,cream);
 for(var ai=0;ai<8;ai++){
  var cx=-56+ai*16;
  for(var si=0;si<9;si++){
   var t=si/8,a=Math.PI*(1-t);
   var seg=bx(g,cx+Math.cos(a)*6.4,
    11.4+Math.sin(a)*5.6,3.82,2.5,1.15,.35,
    si%2?darkStone:stone);
   seg.rotation.z=a-Math.PI/2;}
  bx(g,cx,16.9,3.82,12.8,1.5,.35,stone);
  bx(g,cx,14.6,3.84,1.5,2,.1,S.winMat);}
 bx(g,0,18.6,0,146,1.6,8.8,stone);
 bx(g,0,19.65,0,146,.55,9.4,darkStone);
 [-4.35,4.35].forEach(function(z){
  bx(g,0,20.55,z,146,1.25,.45,stone);
  bx(g,0,21.3,z,146,.28,.65,darkStone);});
 for(var pp=0;pp<25;pp++)
  bx(g,-72+pp*6,20.55,4.62,.42,1.5,.2,cream);
 [-1.1,1.1].forEach(function(o){
  bx(g,0,20.25,o,146,.18,.22,steel);});
 for(var ti=0;ti<37;ti++)
  bx(g,-72+ti*4,20.05,0,1.15,.16,3.4,wood);
 wagon(g,-34,rust,iron,cream,canvas);
 wagon(g,-20,olive,iron,cream,brick);
 wagon(g,16,slate,iron,cream,wood);
 wagon(g,30,rust,iron,cream,canvas);
 /* signal gantry, lamps, lineside hut, beacon */
 [-52,52].forEach(function(x){
  bx(g,x,24.6,3.6,.28,8.6,.28,iron);
  bx(g,x,24.6,-3.6,.28,8.6,.28,iron);
  bx(g,x,28.6,0,.3,.35,7.8,iron);
  bx(g,x,27.7,1.8,.55,1.15,.3,iron);
  bx(g,x,28.05,1.98,.3,.3,.08,S.winMat);
  bx(g,x,27.35,1.98,.3,.3,.08,olive);});
 for(var li=0;li<9;li++){
  bx(g,-64+li*16,22.6,-4.1,.15,3.6,.15,iron);
  bx(g,-64+li*16,24.6,-4.1,.4,.52,.4,S.winMat);
  bx(g,-64+li*16,24.98,-4.1,.54,.12,.54,iron);}
 bx(g,-74,3.4,7,8,6.8,7,brick);
 var hutRoof=bx(g,-74,7.35,7,9,.5,8,iron);
 hutRoof.rotation.z=-.1;
 for(var hw=0;hw<3;hw++)
  bx(g,-76.4+hw*2.4,4.4,10.56,1.2,1.7,.1,
   hw%2?S.winMat:slate);
 bx(g,-74,1.9,10.56,2,3.8,.12,darkStone);
 for(var ri=0;ri<26;ri++)
  bx(g,-72+ri*5.8,1.05,-11-(ri%3),.14,2.1,.14,
   ri%2?olive:grass,(ri%5)*.12);
 for(var ci=0;ci<8;ci++)
  bx(g,-48+ci*7,.7,-8.5,2.4,1.4,1.8,
   ci%2?canvas:wood,ci*.14);
 S.lampMat=mat("r100l_lamp","#e8a08a","#000000");
 bx(g,64,24.8,0,.18,7.4,.18,steel);
 bx(g,64,28.8,0,.75,.75,.75,S.lampMat);
 bx(g,64,29.35,0,.95,.14,.95,iron);
 g.position.set(336,0,-96);g.rotation.y=.62;
 finish(g,true);S.land=g;
 S.landParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r100kit",scene);
 g.parent=truck;
 var steel=mat("r100t_steel","#454e4a"),
  iron=mat("r100t_iron","#2e3436"),
  olive=mat("r100t_olive","#596348"),
  amber=mat("r100t_amber","#c8b98a"),
  cream=mat("r100t_cream","#ddd6c2"),
  slate=mat("r100t_slate","#3d5a63"),
  rust=mat("r100t_rust","#9a4a32"),
  canvas=mat("r100t_canvas","#8a7f63"),
  wood=mat("r100t_wood","#7a5c3a");
 /* ch6: roof basket, spare wheel, crates, jerry cans */
 var st6=stageNode(g,"r100kit_ch6");
 S.kitLampMat=mat("r100t_lamp","#f2d49a","#000000");
 [-.95,.95].forEach(function(x){
  segment(st6,[x,2.58,-2.75],[x,2.58,.95],.06,steel);
  segment(st6,[x,2.86,-2.75],[x,2.86,.95],.05,steel);
  [-2.6,-1.7,-.8,.1,.8].forEach(function(z){
   segment(st6,[x,2.58,z],[x,2.86,z],.04,iron);});});
 [-2.75,.95].forEach(function(z){
  segment(st6,[-.95,2.58,z],[.95,2.58,z],.06,steel);
  segment(st6,[-.95,2.86,z],[.95,2.86,z],.05,steel);});
 for(var ni=0;ni<7;ni++)
  segment(st6,[-.9+ni*.3,2.6,-2.7],
   [-.9+ni*.3,2.6,.9],.025,iron);
 for(var nj=0;nj<7;nj++)
  segment(st6,[-.92,2.62,-2.55+nj*.55],
   [.92,2.62,-2.55+nj*.55],.025,iron);
 var spare=cy(st6,-.42,2.92,-1.95,.92,.3,iron,18);
 bx(st6,-.42,2.92,-1.95,.34,.34,.34,steel);
 bx(st6,.48,2.88,-1.95,.78,.44,1.15,wood);
 bx(st6,.48,3.14,-1.95,.82,.1,1.2,iron);
 bx(st6,-.45,2.86,-.25,.8,.4,1.05,olive);
 bx(st6,.45,2.86,-.25,.8,.4,1.05,canvas);
 [-1.08,1.08].forEach(function(x){
  bx(st6,x,1.02,-2.25,.22,.82,.58,rust);
  bx(st6,x,1.48,-2.25,.24,.1,.38,iron);
  segment(st6,[x*.9,1.42,-2.25],[x,1.42,-2.25],.04,steel);});
 S.kitStages[6]=st6;
 /* ch7: marker lamps, flag pole, mud flaps, beacon */
 var st7=stageNode(g,"r100kit_ch7");
 [-1.18,1.18].forEach(function(x){
  segment(st7,[x,.12,2.65],[x,2.75,2.65],.045,steel);
  bx(st7,x,2.9,2.65,.28,.34,.28,S.kitLampMat);
  bx(st7,x,3.13,2.65,.4,.1,.4,iron);
  segment(st7,[x,.55,2.65],[x*1.32,.06,3.3],.022,iron);
  bx(st7,x*1.32,.15,3.3,.09,.3,.09,iron);
  bx(st7,x,.42,-2.98,.52,.72,.1,slate);
  bx(st7,x,.82,-2.98,.56,.12,.14,amber);});
 segment(st7,[1.18,2.75,2.65],[1.18,4.15,2.65],.03,steel);
 bx(st7,1.52,3.88,2.65,.66,.42,.035,amber,.12);
 bx(st7,1.52,3.88,2.67,.4,.2,.02,rust,.12);
 segment(st7,[-1.18,2.68,2.65],[1.18,2.68,2.65],.018,iron);
 for(var fj=0;fj<7;fj++)
  bx(st7,-1.02+fj*.34,2.47,2.65,.24,.4,.03,
   fj%2?cream:amber,fj*.3);
 bx(st7,0,2.82,1.2,.38,.3,.38,S.kitLampMat);
 bx(st7,0,2.62,1.2,.48,.12,.48,iron);
 S.kitStages[7]=st7;
 finish(g,false);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,basket:false,lamps:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  basket:chapter>=6,lamps:chapter>=7,
  chapter:chapter};}
function barrelReadout(type,dist){
 if(type!=="barrel")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<=6?"close":dist<=18?"good":"far";
 var text=band==="close"?
  "barrel · "+Math.round(dist)+
   "m from the core, too close, the blast will chew your own walls":
  band==="good"?
  "barrel · "+Math.round(dist)+
   "m from the core, right in the lane, shoot it when they bunch":
  "barrel · "+Math.round(dist)+
   "m from the core, far out, they may never bunch around it";
 return {band:band,dist:Math.round(dist),text:text};}
function barrelEl(){
 var el=document.getElementById("r100barrel");
 if(!el){el=document.createElement("div");
  el.id="r100barrel";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(232,120,50,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function barrelTick(){
 var el=barrelEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.barrel&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=barrelReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="close"?"#bc5146":
  r.band==="good"?"#d4b96a":"#8da77c";
 var html="<b style='color:"+colour+"'>Barrel</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastBarrelHTML){
  el.innerHTML=html;S.lastBarrelHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+96,PL.z+212);
  var cy2=dy>200;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.land){var dt=Math.hypot(PL.x-336,PL.z+96);
  var ct=dt>560;if(ct!==S.landCulled){
   S.landCulled=ct;
   S.land.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.glowMat)S.glowMat.emissiveColor=
  dark?new BABYLON.Color3(.62,.32,.1):
  new BABYLON.Color3(.24,.12,.04);
 if(S.kilnMat)S.kilnMat.emissiveColor=
  dark?new BABYLON.Color3(.78,.34,.1):
  new BABYLON.Color3(.34,.13,.04);
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.66,.52,.28):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.7,.54,.3):
  new BABYLON.Color3(0,0,0);
 if(S.winMat)S.winMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.55,.34,.14):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+96,PL.z+212);
 if(d<18&&now-S.lastSoundAt>30000){
  S.lastSoundAt=now;
  playSample("hitwood",clamp(.2-d*.008,.05,.2));}
 var dt=Math.hypot(PL.x-336,PL.z+96);
 if(dt<130&&now-S.lastLandAt>34000){
  S.lastLandAt=now;
  playSample("wind",clamp(.18-dt*.0011,.04,.18));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)barrelTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF99&&
      DF99.state().ready))return;
 S.ready=true;
 buildYard();buildLand();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.land)buildLand();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF100B={refreshYard:refreshYard,
 palletsFor:palletsFor,refreshKit:refreshKit,
 barrelReadout:barrelReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","barrel","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,palletsOn:S.palletsOn,
  yardCulled:S.yardCulled,land:!!S.land,
  landParts:S.landParts,landCulled:S.landCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
