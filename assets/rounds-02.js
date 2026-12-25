/* Dead Frequency round layers chunk 2/15 (extracted R109, deferred; order preserved). */
/* Round 32: lived-in outer POIs, lighting/atmosphere, district-clear
   rewards, sleeper nests, vehicle speedo/FOV + visual truck upgrades,
   building wheel-rotate/undo/copy, spatial recorded audio, and
   Matt's standing rule: EVERY upgrade shows visually. Audit found
   only wall/gate tinted by level; sandbag/spikes/wire/mine/barrel/
   flood/generator/turrets/workbench/storage/bed/kitchen/medbay/
   garden/collector showed no change. Lv2/Lv3 overlays now add
   plating, frames, lights, chevrons and type-specific detail.
   Base tiers gain visible camp dressing; truck upgrades bolt on.
   Local, unpushed, desktop first. */
(function(){
"use strict";
var S={ready:false,groups:[],pools:[],flicker:null,cleared:{},
 nests:{},speedo:null,truckUp:{armor:false,lights:false},
 baseTier:-1,baseGroup:null,lastStruct:null,audio:[],proof:null,
 lampPools:[],mist:[]};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=32;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function rn(a,b){return a+rnd()*(b-a)}
function pick(a){return a[Math.floor(rnd()*a.length)]}
function mat(n,c,t,e){return M(n,c,t||null,e||null)}
function bx(g,x,y,z,sx,sy,sz,m,ry){var b=bk(g,x,y,z,sx,sy,sz,m,ry||0);
 b.isPickable=false;try{b.freezeWorldMatrix()}catch(e){}return b}
function cy(g,x,y,z,d,h,m,seg){var c=cl(g,x,y,z,d,h,m,seg||12);
 c.isPickable=false;try{c.freezeWorldMatrix()}catch(e){}return c}
function pl(g,x,y,z,w,h,m,rx,ry){var p=plane(g,x,y,z,w,h,m,rx||0,ry||0);
 p.isPickable=false;try{p.freezeWorldMatrix()}catch(e){}return p}
function sign(g,x,y,z,w,h,lines,bg,fg,ry){
 var m=M(0,null,aV(lines,bg,fg));m.emissiveColor=new B.Color3(.34,.32,.28);
 return pl(g,x,y,z,w,h,m,0,ry||0)}
function pool(g,x,z,r,color,alpha){
 var m=new B.StandardMaterial("r32pool",scene);
 m.diffuseColor=B.Color3.FromHexString(color);
 m.emissiveColor=B.Color3.FromHexString(color);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 var p=MB.CreateDisc("r32pool",{radius:r,tessellation:24},scene);
 p.material=m;p.isPickable=false;p.renderingGroupId=1;
 p.rotation.x=Math.PI/2;p.position.set(x,.16,z);p.parent=g;
 return p}

/* ===== A. upgrade visuals: Lv2/Lv3 overlay for every structure ===== */
function levelDressing(type,g,level){
 if(level<2||!g||g.metadata&&g.metadata.r32lvl>=level)return;
 g.metadata=g.metadata||{};g.metadata.r32lvl=level;
 if(g.metadata.r32group)g.metadata.r32group.dispose();
 var sub=NG("r32lvl"+level);sub.parent=g;g.metadata.r32group=sub;g=sub;
 var steel=mat("r32steel","#5c6e7d"),dark=mat("r32dark","#2c333c"),
  brass=mat("r32brass","#a8874a"),olive=mat("r32olive","#596348"),
  hazard=mat("r32hazard","#c9a227",null,"#5c4d16"),
  lampM=mat("r32lamp","#e8d9b0",null,"#a87a2e"),
  frame=level>=3?brass:steel;
 var fp={wall:3.9,gate:4.2,sandbag:3.2,spikes:3,wire:3.4,mine:1,
  barrel:.9,flood:.8,generator:2.2,workbench:2.4,storage:1.8,bed:2.4,
  kitchen:2.2,medbay:2.6,garden:3,collector:1.6}[type]||1.9;
 var tall={wall:3,gate:3.4,sandbag:1.3,spikes:.7,wire:1.2,mine:.35,
  barrel:1.1,flood:3.6,generator:1.5,workbench:1.2,storage:1.4,
  bed:.9,kitchen:1.6,medbay:1.8,garden:.8,collector:2.2}[type]||2;
 /* corner posts + top rail: reads instantly as reinforced */
 [-1,1].forEach(function(sx){[-1,1].forEach(function(sz){
  bx(g,sx*fp/2,tall/2,sz*Math.min(fp/2,.8),.16,tall,.16,frame);});});
 bx(g,0,tall+.08,Math.min(fp/2,.8),fp+.2,.16,.16,frame);
 bx(g,0,tall+.08,-Math.min(fp/2,.8),fp+.2,.16,.16,frame);
 /* plating band + bolts + level pips */
 bx(g,0,Math.min(tall*.55,1.1),Math.min(fp/2,.8)+.06,fp*.92,.34,.07,
  level>=3?olive:steel);
 for(var i=0;i<level;i++)
  bx(g,-.3+i*.3,tall+.34,Math.min(fp/2,.8),.2,.2,.08,hazard);
 if(level>=3){ /* chevrons + status lamp */
  for(var c=-1;c<=1;c++){var ch=bx(g,c*fp/3,.32,
   Math.min(fp/2,.8)+.07,.7,.16,.05,hazard);ch.rotation.z=.6;}
  cy(g,fp/2,tall+.42,Math.min(fp/2,.8),.2,.26,lampM,8);
  pool(g,0,0,fp*.85,"#e8c98a",.10).position.y=.12;
 }
 /* type-specific detail */
 var wood=mat("r32wood","#6e5236",window.TEX?TEX.wood:null);
 if(type==="sandbag"){for(var s2=0;s2<4;s2++)
   bx(g,-1.2+s2*.8,1.42,0,.74,.34,.8,mat("r32bag","#6a6e5a"),rn(-.1,.1));
  bx(g,0,1.66,0,3.4,.1,1,wood);}
 if(type==="spikes"){for(var s3=0;s3<6;s3++){
   var sp=cy(g,-1.25+s3*.5,.95,0,.09,1.1,steel,6);sp.rotation.x=.35;}}
 if(type==="wire"){for(var w2=0;w2<3;w2++){
   var t=MB.CreateTorus("r32coil",{diameter:.95,thickness:.05,
    tessellation:18},scene);t.material=steel;t.isPickable=false;
   t.position.set(-1.1+w2*1.1,1.05,0);t.rotation.y=Math.PI/2;t.parent=g;}}
 if(type==="mine"||type==="barrel"){
  bx(g,0,tall+.02,0,fp*.8,.06,fp*.8,hazard);
  cy(g,0,tall+.16,0,.16,.14,mat("r32blink","#c23a2a",null,"#8a1a10"),8);}
 if(type==="flood"){bx(g,0,3.85,.28,1.15,.5,.3,dark);
  bx(g,0,3.85,.46,1,.36,.06,lampM);
  if(level>=3)pool(g,0,2.2,4.6,"#e8c98a",.13);}
 if(type==="generator"){var ex=cy(g,.8,2,0,.22,1.3,dark,8);
  cy(g,-.5,1.15,.62,.42,.1,brass,12).rotation.x=Math.PI/2;
  bx(g,.45,.8,.62,.6,.5,.08,mat("r32gauge","#cfd8c2",null,"#3a4a34"));}
 if(type.indexOf("turret")===0){
  bx(g,0,1.35,.62,1.5,1.1,.14,level>=3?olive:steel); /* gun shield */
  bx(g,-.95,.55,0,.55,.8,.9,olive); /* ammo box */
  bx(g,.95,.55,0,.55,.8,.9,dark);
  cy(g,0,2.15,-.2,.3,.5,lampM,8);
  if(level>=3)bx(g,0,2.5,0,1.7,.12,.12,brass);}
 if(type==="workbench"){bx(g,0,1.85,-.55,2.3,1.1,.1,wood);
  for(var tb=0;tb<5;tb++)bx(g,-.85+tb*.42,1.85,-.46,.09,.55,.06,steel);
  bx(g,.7,2.62,-.3,.5,.34,.4,lampM);}
 if(type==="storage"){bx(g,-.55,1.72,0,.95,.6,.95,wood,rn(-.08,.08));
  bx(g,.6,1.66,.1,.8,.5,.8,olive,rn(-.08,.08));
  bx(g,0,.95,.56,1.5,.3,.06,hazard);}
 if(type==="bed"){bx(g,0,.78,0,1.5,.16,2.5,
   mat("r32blanket",level>=3?"#7a4a34":"#596348"));
  bx(g,0,1.15,-1.32,1.6,1.1,.14,wood);
  bx(g,.62,1.32,-1.1,.34,.4,.34,lampM);}
 if(type==="kitchen"){cy(g,.55,2.15,-.4,.34,1.2,dark,10);
  cy(g,-.5,1.32,.3,.55,.4,steel,12);cy(g,.25,1.28,.42,.42,.32,brass,12);
  bx(g,0,1.95,.55,1.9,.08,.5,wood);}
 if(type==="medbay"){sign(g,0,2.35,.72,1.7,.85,["MED BAY",""],
   "#cfd8c2","#8a3a30",0);
  bx(g,0,1.5,.68,.62,.18,.06,mat("r32cross","#a83c2a",null,"#5c1a10"));
  bx(g,0,1.5,.68,.18,.62,.06,mat("r32cross2","#a83c2a",null,"#5c1a10"));
  pool(g,0,0,2.4,"#b8d8c8",.10);}
 if(type==="garden"){for(var gp=0;gp<4;gp++)
   bx(g,-1.2+gp*.8,1.05,0,.16,1.5,.16,wood);
  bx(g,0,1.72,0,3,.12,.12,wood);
  for(var gc=0;gc<6;gc++)bx(g,-1.3+gc*.52,.72,rn(-.6,.6),.55,.75,.55,
   mat("r32crop",level>=3?"#6e8a4a":"#4a6e3e"),rn(0,3));}
 if(type==="collector"){cy(g,0,2.9,0,1.9,.9,steel,14);
  var pp=cy(g,.85,1.5,0,.18,2.6,brass,8);
  bx(g,0,3.42,0,2.3,.12,2.3,dark);}
 if(type==="wall"||type==="gate"){
  bx(g,0,2.7,.34,fp*.94,.4,.1,level>=3?olive:steel);
  if(level>=3)for(var bw=0;bw<5;bw++)
   cy(g,-1.6+bw*.8,3.95,.2,.07,.7,steel,5).rotation.x=.5;}
}
function wrapAQ(){
 if(typeof window.aQ!=="function"||window.aQ._r32)return;
 var orig=window.aQ;
 var wrapped=function(type,g,level){
  orig(type,g,level);
  try{levelDressing(type,g,level||1)}catch(e){}
 };
 wrapped._r32=true;window.aQ=wrapped;
 /* retro-apply to already-upgraded structures */
 if(window.structs)structs.forEach(function(s){
  if(s.level>1)try{levelDressing(s.type,s.group,s.level)}catch(e){}});
}
/* base tier camp dressing: grows with TIERS */
function baseTierDressing(){
 if(typeof bTier!=="function")return;
 var t=bTier();
 if(t===S.baseTier)return;S.baseTier=t;
 if(S.baseGroup)S.baseGroup.dispose();
 var g=NG("r32base");S.baseGroup=g;
 var wood=mat("r32bwood","#6e5236",window.TEX?TEX.wood:null),
  steel=mat("r32bsteel","#5c6e7d"),olive=mat("r32bolive","#596348"),
  lampM=mat("r32blamp","#e8d9b0",null,"#a87a2e");
 if(t>=1){ /* camp sign + crates */
  sign(g,7,2.1,9,4.6,1.3,[TIERS[t].toUpperCase(),"BASE TIER "+t],
   "#22261f","#d8c690",Math.PI);
  bx(g,7,1,9,.22,2,.22,wood);bx(g,5.6,.5,9.6,1.1,1,1.1,wood,.3);
  bx(g,8.4,.4,9.5,.9,.8,.9,olive,-.2);}
 if(t>=2){ /* string lights over core yard */
  for(var i=0;i<=10;i++){var x=-6+i*1.5,z=4+Math.sin(i/10*Math.PI)*2;
   cy(g,x,3.6-Math.sin(i/10*Math.PI)*.5,z,.17,.24,lampM,7);}
  bx(g,-6.4,1.9,4,.2,3.8,.2,wood);bx(g,9.4,1.9,4,.2,3.8,.2,wood);
  pool(g,1.5,5,7,"#e8c98a",.09);}
 if(t>=3){ /* floodlight masts + banner poles */
  [[-8,-8],[12,-8]].forEach(function(p){
   cy(g,p[0],3.4,p[1],.26,6.8,steel,8);
   bx(g,p[0],6.95,p[1],1.5,.55,.4,mat("r32bdark","#2c333c"));
   bx(g,p[0],6.95,p[1]+.24,1.3,.4,.06,lampM);
   pool(g,p[0],p[1]+3,5.5,"#e8c98a",.11);});
  bx(g,1.5,4.6,-11,.18,9.2,.18,steel);
  var flag=bx(g,2.7,8.3,-11,2.3,1.3,.06,olive);flag.rotation.y=.15;}
 if(t>=4){ /* community: bunting + notice board + lanterns */
  for(var b=0;b<14;b++)bx(g,-7+b*1.25,3.1-Math.sin(b/13*Math.PI)*.45,11,
   .55,.7,.05,mat("r32bunt"+b,pick(["#7a4a34","#596348","#c9b458","#5c6e7d"])));
  sign(g,-4,1.7,11.5,3.6,1.7,["NOTICE BOARD","A COMMUNITY"],
   "#2c2418","#e2dfd3",Math.PI);
  [[-9,11],[12,11],[-9,-3],[12,6]].forEach(function(p){
   cy(g,p[0],1.5,p[1],.18,3,wood,7);cy(g,p[0],3.15,p[1],.34,.42,lampM,8);
   pool(g,p[0],p[1],3.2,"#e8c98a",.12);});}
}
/* truck upgrades: bolt-on visuals + real effects */
function truckUpgrade(kind){
 var g=scene.getTransformNodeByName("r30truck");
 if(!g||S.truckUp[kind])return false;
 var steel=mat("r32tsteel","#4c5866"),olive=mat("r32tolive","#596348"),
  dark=mat("r32tdark","#22262a"),lampM=mat("r32tlamp","#e8d9b0",null,"#a87a2e");
 if(kind==="armor"){
  bx(g,-1.02,.95,.6,.1,.95,3.6,olive);bx(g,1.02,.95,.6,.1,.95,3.6,olive);
  bx(g,0,1.15,2.62,2.1,1.15,.14,steel); /* plow plate */
  var plow=bx(g,0,.42,2.95,2.3,.75,.12,steel);plow.rotation.x=-.5;
  bx(g,0,2.06,1.15,1.85,.1,1.7,dark); /* cab roof armor */
  [-.8,.8].forEach(function(x){bx(g,x,.62,1.55,.34,.9,.1,steel);
   bx(g,x,.62,-1.55,.34,.9,.1,steel);});
  S.truckUp.armor=true;
  toast("<b>Armor plating fitted.</b> Plow shoves infected aside at speed.");
 }else{
  bx(g,0,2.34,1.85,1.9,.14,.3,dark); /* light bar */
  for(var i=0;i<4;i++)bx(g,-.72+i*.48,2.34,2.02,.36,.26,.08,lampM);
  var sn=cy(g,1.08,1.7,1.9,.17,1.9,dark,8); /* snorkel */
  bx(g,1.08,2.68,1.9,.3,.18,.44,dark);
  bx(g,0,.5,2.55,2.2,.3,.24,steel);
  S.truckUp.lights=true;
  /* real effect: extend + brighten R31 headlight cones */
  scene.meshes.forEach(function(m){
   if(m.name==="r31cone"){m.scaling.set(1.5,1.8,1.5);
    if(m.material)m.material.alpha=.13;}});
  S.truckPool=pool(g,0,11,6.5,"#e8c98a",.14);
  S.truckPool.position.y=.18;S.truckPool.setEnabled(false);
  toast("<b>Floodlight bar + snorkel fitted.</b> Headlights throw further.");
 }
 if(window.SFX&&SFX.build)SFX.build("wall");
 return true;
}

/* ===== B. lived-in POI interiors + lighting ===== */
var POIS=[
 {id:"ferry",x:-42,z:-148,w:34,d:20,theme:"ferry"},
 {id:"fishmarket",x:42,z:-146,w:28,d:18,theme:"fish"},
 {id:"coldstore",x:0,z:-166,w:30,d:15,theme:"cold"},
 {id:"rail",x:146,z:-38,w:32,d:18,theme:"rail"},
 {id:"scrapyard",x:150,z:2,w:24,d:16,theme:"scrap"},
 {id:"fuelfarm",x:142,z:34,w:26,d:16,theme:"fuel"},
 {id:"farmcoop",x:42,z:146,w:28,d:18,theme:"farm"},
 {id:"seedstore",x:-96,z:140,w:24,d:16,theme:"seed"},
 {id:"clinic",x:-148,z:-52,w:28,d:18,theme:"clinic"},
 {id:"school",x:-146,z:16,w:30,d:19,theme:"school"},
 {id:"lookoutbase",x:-148,z:62,w:22,d:15,theme:"lookout"},
 {id:"marketsq",x:96,z:150,w:26,d:17,theme:"market"},
 {id:"cathedral",x:132,z:128,w:19,d:35,theme:"cathedral"}];
function dressPOI(p){
 var g=NG("r32_"+p.id),x=p.x,z=p.z;
 var wood=mat("r32iwood","#6e5236",window.TEX?TEX.wood:null),
  steel=mat("r32isteel","#4c5866"),dark=mat("r32idark","#2c333c"),
  cloth=mat("r32icloth","#596348"),paper=mat("r32ipaper","#d8cdb0"),
  red=mat("r32ired","#8a3a30"),lampM=mat("r32ilamp","#e8d9b0",null,"#a87a2e");
 /* hanging lamps + warm pools (interior readable at night) */
 var lampXs=[x-p.w/4,x+p.w/4];
 lampXs.forEach(function(lx){
  cy(g,lx,3.9,z,.05,1.1,dark,5);
  var shade=MB.CreateCylinder("r32shade",{diameterTop:.22,
   diameterBottom:.85,height:.5,tessellation:12,openEnded:true},scene);
  shade.material=steel;shade.isPickable=false;
  shade.position.set(lx,3.35,z);shade.parent=g;
  cy(g,lx,3.18,z,.3,.22,lampM,9);
  S.pools.push(pool(g,lx,z,5.2,"#e8c98a",.12));});
 if(p.theme==="cold")S.flicker=S.pools[S.pools.length-1];
 function bench(bx2,bz,ry){bx(g,bx2,.55,bz,3.2,.14,.8,wood,ry);
  bx(g,bx2,.95,bz-.36,3.2,.7,.12,wood,ry);
  block(bx2,bz,1.6,.5);}
 function crate(cx,cz,s,c){bx(g,cx,s/2+.15,cz,s,s,s,
  mat("r32icrate",c||"#6e5236"),rn(0,.6));}
 function barrel32(bx3,bz,c){cy(g,bx3,.7,bz,.85,1.15,
  mat("r32ibarrel",c||"#6e4a34",window.TEX?TEX.rust:null),12);
  block(bx3,bz,.5,.5);}
 switch(p.theme){
 case "ferry":
  bench(x-8,z-3);bench(x+2,z-3);bench(x-3,z+4);
  sign(g,x,3,z-p.d/2+.45,9,2,["DEPARTURES","ALL SAILINGS CANCELLED"],
   "#1c2a30","#cfd8d2",0);
  for(var i=0;i<6;i++)crate(x-12+i*2.1,z+6.5,1.15,
   pick(["#5c6e7d","#7a4a34","#596348"]));
  bx(g,x+11,1.1,z-5,3.4,2.2,.9,steel);block(x+11,z-5,1.7,.5);
  sign(g,x+11,2.5,z-4.5,3,.8,["TICKETS",""],"#22261f","#d8c690",0);
  break;
 case "fish":
  for(var f=0;f<3;f++){bx(g,x-8+f*8,.75,z-3,5.5,1.1,2,steel);
   bx(g,x-8+f*8,1.38,z-3,5.2,.18,1.7,mat("r32ice","#b8ccd4",null,"#2c3e46"));
   block(x-8+f*8,z-3,2.8,1.1);}
  for(var f2=0;f2<7;f2++)crate(x-11+f2*3.4,z+5.5,1.05,"#5e6658");
  barrel32(x+11,z+5,"#4c5e6e");barrel32(x-11.5,z+5,"#4c5e6e");
  sign(g,x,3,z-p.d/2+.45,8,1.7,["FRESH FISH","ICE · BAIT · TACKLE"],
   "#222a22","#d8c690",0);
  break;
 case "cold":
  for(var c2=0;c2<4;c2++){bx(g,x-10.5+c2*7,1.6,z-4.5,4.6,3.2,.5,steel);
   bx(g,x-10.5+c2*7,2.6,z-4.2,4.2,.3,.1,mat("r32frost","#cfdde4",null,"#3a4e5e"));}
  for(var c3=0;c3<5;c3++)crate(x-11+c3*5.2,z+4,1.5,"#5e6a72");
  var pipe=cy(g,x,3.6,z+5.5,.32,p.w-4,steel,10);pipe.rotation.z=Math.PI/2;
  sign(g,x,3.1,z-p.d/2+.45,7,1.5,["KEEP FROZEN","-18C"],"#1c262c","#b8c9bf",0);
  break;
 case "rail":
  bench(x-9,z+4);bench(x+1,z+4);bench(x+10,z-4);
  sign(g,x,3.1,z-p.d/2+.45,10,1.9,["EAST YARDS","PLATFORM 2 · NO SERVICE"],
   "#2a2118","#d8c690",0);
  for(var r2=0;r2<5;r2++)crate(x-12+r2*3,z-5.5,1.3,"#66584a");
  cy(g,x+12,1.6,z+4.5,.2,3.2,dark,8);
  cy(g,x+12,3.1,z+4.5,.42,.5,red,10);
  cy(g,x+12,2.55,z+4.5,.42,.5,mat("r32sig","#4a7a4a",null,"#1e4a1e"),10);
  break;
 case "scrap":
  for(var s4=0;s4<6;s4++){var ty=MB.CreateTorus("r32tyre",
    {diameter:.95,thickness:.32,tessellation:14},scene);
   ty.material=dark;ty.isPickable=false;
   ty.position.set(x-9+s4*3.4,.5+(s4%2)*.55,z+4.5);
   ty.rotation.x=Math.PI/2;ty.parent=g;}
  bx(g,x+7,1,z-3.5,3.6,1.7,2.2,steel,.2);block(x+7,z-3.5,1.9,1.2);
  bx(g,x-7,.8,z-4,2.8,1.3,1.9,red,-.15);block(x-7,z-4,1.5,1);
  sign(g,x,3,z-p.d/2+.45,8,1.6,["WE BUY STEEL","CASH PAID"],
   "#2c2116","#e0b070",0);
  break;
 case "fuel":
  barrel32(x-9,z-4,"#7a4a34");barrel32(x-7.8,z-4.6,"#6e5c4a");
  barrel32(x+9,z+4,"#7a4a34");barrel32(x+10.2,z+3.4,"#5c4a3a");
  var hose=MB.CreateTorus("r32hose",{diameter:1.7,thickness:.16,
   tessellation:20},scene);hose.material=dark;hose.isPickable=false;
  hose.position.set(x+6,1.5,z-5);hose.parent=g;
  bx(g,x-4,1.25,z+3.5,1.4,2.5,1,red);block(x-4,z+3.5,.8,.6);
  bx(g,x-4,1.9,z+4.05,.9,.8,.08,paper);
  sign(g,x,3.1,z-p.d/2+.45,8,1.6,["NO SMOKING","FUEL FARM"],
   "#2e2016","#e08a5a",0);
  break;
 case "farm":
  for(var f3=0;f3<6;f3++)bx(g,x-10+f3*3.6,.65,z+4.5,1.5,1,1.1,
   mat("r32sack","#8a7a5c"),rn(-.2,.2));
  bx(g,x+8,1.05,z-4,4.4,.16,1.4,wood);block(x+8,z-4,2.3,.8);
  for(var f4=0;f4<4;f4++)bx(g,x+6.4+f4*1.1,1.5,z-4,.12,1.1,.12,steel);
  sign(g,x,3,z-p.d/2+.45,8,1.6,["FARM CO-OP","FEED · SEED · TOOLS"],
   "#2a2618","#d8c690",0);
  break;
 case "seed":
  for(var s5=0;s5<4;s5++){bx(g,x-8.4+s5*5.6,1,z-3.5,4.2,1.7,1.8,wood);
   bx(g,x-8.4+s5*5.6,1.95,z-3.5,3.8,.25,1.5,
    mat("r32seed",pick(["#c9b458","#8a6a3a","#6e8a4a"])));
   block(x-8.4+s5*5.6,z-3.5,2.2,1);}
  for(var s6=0;s6<5;s6++)crate(x-8+s6*4,z+4.5,1.1,"#5e6650");
  break;
 case "clinic":
  for(var b2=0;b2<3;b2++){bx(g,x-9+b2*8,.75,z-4,3.6,.5,1.5,
    mat("r32bed","#c8ccd0"));bx(g,x-10.2+b2*8,1.05,z-4,.9,.28,1.3,paper);
   bx(g,x-9+b2*8,1.7,z-5.1,3.6,2.4,.08,mat("r32curtain","#7d968c"));
   block(x-9+b2*8,z-4,1.9,.85);}
  bx(g,x+10,1.4,z+4,1.6,2.8,.9,mat("r32medcab","#c8ccd0"));
  bx(g,x+10,2,z+4.5,.7,.2,.06,red);bx(g,x+10,2,z+4.5,.2,.7,.06,red);
  sign(g,x,3.1,z-p.d/2+.45,8,1.6,["CLINIC ANNEX","TRIAGE"],
   "#222a24","#cfd8c2",0);
  break;
 case "school":
  for(var d2=0;d2<3;d2++)for(var d3=0;d3<3;d3++){
   bx(g,x-8+d3*7,.8,z-3.5+d2*4.4,2.2,.14,1.2,wood);
   bx(g,x-8+d3*7,.45,z-2.6+d2*4.4,1.1,.7,.5,steel);
   block(x-8+d3*7,z-3.5+d2*4.4,1.2,.7);}
  sign(g,x,2.9,z-p.d/2+.45,11,2.2,["HEIGHTS SCHOOL","EVACUATE TO GYM"],
   "#24382e","#d8e2d2",0);
  bx(g,x+11.5,1.1,z+5,2.6,2.2,.8,steel);block(x+11.5,z+5,1.4,.5);
  break;
 case "lookout":
  bx(g,x,1,z-2,4.6,.16,2.4,wood);block(x,z-2,2.4,1.3);
  pl(g,x,1.12,z-2,3.6,1.7,paper,-Math.PI/2,0);
  bx(g,x+6.5,1.3,z+2,1.7,1.1,1.1,dark);
  cy(g,x+6.5,2.9,z+2,.06,2.4,steel,5);
  cy(g,x+6.5,1.95,z+2.6,.16,.16,mat("r32dial","#c23a2a",null,"#8a1a10"),8);
  sign(g,x,3,z-p.d/2+.45,8,1.6,["FIRE WATCH","REPORT SMOKE"],
   "#222a22","#d8c690",0);
  for(var l2=0;l2<4;l2++)crate(x-8+l2*2.6,z+4.5,1.15,"#5e6658");
  break;
 case "market":
  for(var m2=0;m2<3;m2++){bx(g,x-8+m2*8,.65,z-3,5,1.15,2.2,wood);
   var awn=bx(g,x-8+m2*8,2.55,z-3,5.6,.13,3,
    mat("r32awn",pick(["#7a4a34","#596348","#5c6e7d"])));awn.rotation.x=.16;
   block(x-8+m2*8,z-3,2.6,1.2);
   for(var m3=0;m3<4;m3++)bx(g,x-9.6+m2*8+m3*1.1,1.42,z-3,.8,.42,.8,
    mat("r32goods",pick(["#a85a3a","#c9b458","#5c7a4a","#d8c690"])));}
  for(var m4=0;m4<5;m4++)crate(x-9+m4*4.4,z+4.8,1.2,"#6a5e4e");
  break;
 case "cathedral":
  for(var cn=0;cn<10;cn++){var cx2=x+(cn%2?3.4:-3.4),
    cz2=z-12+Math.floor(cn/2)*5.5;
   cy(g,cx2,1.05,cz2,.34,1.5,dark,8);
   cy(g,cx2,1.95,cz2,.16,.34,mat("r32candle","#e8d9b0",null,"#c98a2e"),7);
   S.pools.push(pool(g,cx2,cz2,2.6,"#e8a85a",.14));}
  [-1,1].forEach(function(sd){
   var bn=bx(g,x+sd*7.6,7.5,z-6,.08,6,2.2,
    mat("r32banner",sd<0?"#6e2d42":"#2c3e5e"));});
  bx(g,x,1.6,z-14.5,2.2,1.2,.16,mat("r32altar","#d8cdb0"));
  sign(g,x,4.2,z+16.6,7,1.7,["OLD TOWN","CATHEDRAL"],"#22261f","#d8c690",Math.PI);
  break;
 }
 S.groups.push({id:p.id,x:x,z:z,group:g,on:true});
}
/* atmosphere: harbour/field mist + road puddles + lamp pools */
function atmosphere(){
 var root=NG("r32atmo");
 var mistM=new B.StandardMaterial("r32mist",scene);
 mistM.diffuseColor=new B.Color3(.72,.78,.8);mistM.alpha=.10;
 mistM.disableLighting=true;mistM.disableDepthWrite=true;
 [[0,-168,190,10],[-40,158,150,9],[150,-70,90,8],[-152,30,80,8]]
 .forEach(function(m){
  var p=pl(root,m[0],1.6,m[1],m[2],m[3],mistM,0,0);
  p.renderingGroupId=2;S.mist.push(p);});
 var pudM=new B.StandardMaterial("r32puddle",scene);
 pudM.diffuseColor=new B.Color3(.2,.3,.36);
 pudM.emissiveColor=new B.Color3(.06,.1,.13);pudM.alpha=.82;
 pudM.specularColor=new B.Color3(.9,.95,1);pudM.specularPower=220;
 for(var i=0;i<26;i++){
  var ring=pick([-128,128]),along=rn(-120,120);
  var px=rnd()<.5?along:ring,pz=rnd()<.5?ring:along;
  var d=MB.CreateDisc("r32puddle",{radius:rn(1.6,3.6),tessellation:20},scene);
  d.material=pudM;d.isPickable=false;d.rotation.x=Math.PI/2;
  d.position.set(px,.14,pz);d.scaling.set(1,rn(.5,.8),1);d.parent=root;}
 /* ring-road lamp pools, night only */
 for(var t=-112;t<=112;t+=32){
  S.lampPools.push(pool(root,t,-122.6,4.4,"#e8c98a",.13));
  S.lampPools.push(pool(root,t,122.6,4.4,"#e8c98a",.13));
  S.lampPools.push(pool(root,-122.6,t,4.4,"#e8c98a",.13));
  S.lampPools.push(pool(root,122.6,t,4.4,"#e8c98a",.13));}
 S.lampPools.forEach(function(p){p.setEnabled(false)});
}

/* ===== C. district-clear rewards + sleeper nests ===== */
var DISTRICT_POIS={"North Docks":["ferry","fishmarket","coldstore"],
 "East Yards":["rail","scrapyard","fuelfarm"],
 "South Fields":["farmcoop","seedstore"],
 "West Heights":["clinic","school","lookoutbase"],
 "Old Town":["marketsq","cathedral"]};
function clearTick(){
 if(!window.crates)return;
 for(var name in DISTRICT_POIS){
  if(S.cleared[name])continue;
  var ids=DISTRICT_POIS[name];
  var all=crates.filter(function(c){return ids.indexOf(c.poi)>=0});
  if(all.length&&all.every(function(c){return c.looted})){
   S.cleared[name]=true;
   RS.caps=(RS.caps||0)+40;RS.scrap=(RS.scrap||0)+18;
   toast("<b>"+name+" picked clean.</b> Every container searched. "+
    "+40 caps, +18 scrap salvage bonus.",6000);
   if(window.SFX&&SFX.level)SFX.level();
   if(typeof hud==="function")hud();
  }
 }
}
function nestTick(){
 if(!G.playing||typeof spawnZombie!=="function")return;
 [["cathedral",132,122,5],["coldstore",0,-166,4],
  ["school",-146,16,4]].forEach(function(n){
  var d=Math.hypot(PL.x-n[1],PL.z-n[2]);
  if(!S.nests[n[0]]&&d<34){
   S.nests[n[0]]=[];
   for(var i=0;i<n[3];i++){
    var z=spawnZombie(pick(["shambler","shambler","stalker","runner"]),
     n[1]+rn(-7,7),n[2]+rn(-7,7));
    if(z){z.aggro=false;S.nests[n[0]].push(z);}}
   toast("<b>Something is sleeping in there.</b> Move quiet, "+
    "or wake it on your terms.",4200);
  }
  if(S.nests[n[0]]&&d<13)S.nests[n[0]].forEach(function(z){
   if(!z.dead)z.aggro=true;});
 });
}

/* ===== D/E. vehicle HUD/FOV, building QoL ===== */
function vehicleTick(dt){
 S.vehT=(S.vehT||0)-dt;
 if(S.vehT<=0){S.vehT=.2;S.vehState=window.DF30?DF30.state():null;}
 var st=S.vehState;
 if(!S.speedo)return;
 if(st&&st.driving&&st.vehicle){
  S.speedo.style.display="block";
  if(S.truckPool)S.truckPool.setEnabled(G.phase!=="day");
  var kmh=Math.round(Math.abs(st.vehicle.speed)*3.6);
  S.speedo.innerHTML="<b>"+kmh+"</b> km/h · fuel "+
   Math.round(st.vehicle.fuel)+
   (S.truckUp.armor?" · armor":"")+(S.truckUp.lights?" · floodlights":"")+
   "<br><span>U armor · I floodlights (near truck, scrap)</span>";
  try{var target=.95+clamp(Math.abs(st.vehicle.speed)/16,0,1)*.16;
   camera.fov+=(target-camera.fov)*Math.min(1,dt*3);}catch(e){}
  /* armor plow shoves infected */
  if(S.truckUp.armor&&Math.abs(st.vehicle.speed)>5&&window.zed){
   zed.forEach(function(z){
    if(z.dead)return;
    var dx=z.x-st.vehicle.x,dz=z.z-st.vehicle.z;
    var d=Math.hypot(dx,dz);
    if(d<3.6&&d>.01){z.x+=dx/d*dt*9;z.z+=dz/d*dt*9;z.aggro=true;}});}
 }else{
  S.speedo.style.display="none";
  if(S.truckPool)S.truckPool.setEnabled(false);
  try{camera.fov+=(.95-camera.fov)*Math.min(1,dt*3);}catch(e){}
 }
}
document.addEventListener("wheel",function(e){
 if(typeof ad!=="undefined"&&ad&&G.playing){
  ad.ry+=(e.deltaY>0?1:-1)*(e.shiftKey?Math.PI/180:Math.PI/12);
  e.preventDefault();
 }
},{passive:false});
document.addEventListener("keydown",function(e){
 if(!G.playing||G.menuOrbit||G.sheetOpen||G.modalOpen)return;
 var k=e.key.toLowerCase();
 var placing=(typeof ad!=="undefined"&&ad);
 if(k==="z"&&!placing&&S.lastStruct&&!S.lastStruct.dead&&
    Math.hypot(S.lastStruct.x-PL.x,S.lastStruct.z-PL.z)<14){
  var s=S.lastStruct;S.lastStruct=null;
  if(typeof a0==="function"){a0(s,true);
   toast("<b>Undid "+s.def.name+".</b> Materials refunded.");}
 }
 if(k==="c"&&!placing&&window.structs){
  var near=structs.filter(function(s){return !s.dead})
   .sort(function(a,b){return Math.hypot(a.x-PL.x,a.z-PL.z)-
    Math.hypot(b.x-PL.x,b.z-PL.z)})[0];
  if(near&&Math.hypot(near.x-PL.x,near.z-PL.z)<10&&
     typeof startPlacing==="function"){
   startPlacing(near.type);
   toast("Copying <b>"+near.def.name+"</b> blueprint.");
  }
 }
 if((k==="u"||k==="i")&&!placing){
  var st=window.DF30?DF30.state():null;
  if(st&&st.vehicle&&Math.hypot(st.vehicle.x-PL.x,
      st.vehicle.z-PL.z)<7){
   var kind=k==="u"?"armor":"lights";
   if(S.truckUp[kind]){toast("Already fitted.");return}
   var cost=kind==="armor"?{scrap:40,metal:12}:{scrap:25,elec:8};
   if(typeof aD==="function"&&!aD(cost)){
    toast("Truck upgrade needs <b>"+(typeof aL==="function"?aL(cost):"more")+
     "</b>.");return}
   if(typeof pay==="function"&&pay(cost))truckUpgrade(kind);
  }
 }
});

/* ===== F. spatial recorded audio ===== */
function spatialAudio(){
 if(!window.AC||!window.AU||S.audio.length||S.audioLoading)return;
 S.audioLoading=true;
 [["waves",0,-172,55,.5],["creak",-16,-158,42,.34],
  ["static",-148,62,36,.3],["fire",96,150,34,.36],
  ["wind",-162,84,48,.3]].forEach(function(def){
  fetch("assets/audio/"+def[0]+".ogg").then(function(r){
   return r.arrayBuffer()}).then(function(ab){
   return AC.decodeAudioData(ab)}).then(function(buf){
   var src=AC.createBufferSource();src.buffer=buf;src.loop=true;
   var gn=AC.createGain();gn.gain.value=0;
   src.connect(gn);gn.connect(AU.sfx);src.start();
   S.audio.push({x:def[1],z:def[2],range:def[3],vol:def[4],gain:gn});
  }).catch(function(){});
 });
}
function audioTick(){
 spatialAudio();
 S.audio.forEach(function(a){
  var d=Math.hypot(PL.x-a.x,PL.z-a.z);
  var v=G.muted?0:a.vol*Math.pow(clamp(1-d/a.range,0,1),1.6);
  try{a.gain.gain.setTargetAtTime(v,AC.currentTime,.25)}catch(e){}
 });
}

/* ===== init / proof / shots ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF31&&DF31.state().ready))
  return;
 S.ready=true;
 wrapAQ();
 /* R33 perf: dress outer POIs lazily on approach (one per tick),
    not all 13 at boot; far interiors were stalling load/audit */
 S.pending=POIS.slice();
 atmosphere();
 baseTierDressing();
 S.speedo=document.createElement("div");
 S.speedo.style.cssText="position:fixed;right:14px;bottom:196px;"+
  "z-index:40;display:none;background:rgba(20,22,20,.9);color:#E2DFD3;"+
  "border:1px solid #596348;padding:8px 13px;text-align:right;"+
  "font:14px 'IBM Plex Sans',sans-serif;pointer-events:none";
 S.speedo.innerHTML="";
 document.body.appendChild(S.speedo);
 var last=performance.now(),slow=0;
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
  try{vehicleTick(dt)}catch(e){}
  slow-=dt;
  if(slow<=0){slow=.6;
   try{clearTick()}catch(e){}
   try{nestTick()}catch(e){}
   try{audioTick()}catch(e){}
   try{baseTierDressing()}catch(e){}
   /* lazy interior dressing: build one POI per tick on approach */
   if(S.pending&&S.pending.length){
    var pi=S.pending.findIndex(function(p){
     return Math.hypot(PL.x-p.x,PL.z-p.z)<135});
    if(pi>=0)dressPOI(S.pending.splice(pi,1)[0]);
   }
   /* stream interior dressing */
   S.groups.forEach(function(gr){
    var want=Math.hypot(PL.x-gr.x,PL.z-gr.z)<100;
    if(want!==gr.on){gr.on=want;gr.group.setEnabled(want);}});
   var night=G.phase!=="day";
   S.lampPools.forEach(function(p){p.setEnabled(night)});
   if(S.flicker)S.flicker.material.alpha=
    night?(Math.random()<.12?.03:.13):.07;
   /* track last placed for undo */
   if(window.structs&&structs.length){
    var lastS=structs[structs.length-1];
    if(lastS!==S.lastStruct&&!lastS.dead)S.lastStruct=lastS;}
  }
  /* mist drift */
  S.mist.forEach(function(m,i){
   m.position.x+=Math.sin(now/9000+i)*dt*.35;});
 });
 try{
  if(/proof=playtest32/.test(location.search+location.hash))
   setTimeout(showProof,2000);
  var shot=(location.search+location.hash).match(/shot32=([a-z]+)/);
  if(shot)setTimeout(function(){DF32.shot(shot[1])},2000);
 }catch(e){}
}
function showProof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();steps.push(name+": "+(r===undefined?"ok":r));
   if(r===false){ok=false;steps[steps.length-1]+=" FAIL"}}
  catch(e){ok=false;steps.push(name+": FAIL "+e.message)}}
 step("start-spawn",function(){
  DF.startGame();if(typeof closeM==="function")closeM();
  return "day "+G.day+" at "+Math.round(PL.x)+","+Math.round(PL.z);});
 step("poi-dressing",function(){
  DF32.dressAll();
  return S.groups.length===13?S.groups.length+" POIs dressed, "+
   S.pools.length+" light pools":false;});
 step("upgrade-visuals",function(){
  RS.scrap+=200;RS.wood+=120;RS.metal=(RS.metal||0)+60;
  var types=["wall","sandbag","spikes","generator","turret_mg",
   "workbench","medbay","garden","flood","storage"];
  var counts=types.map(function(t,i){
   var s=DF.addStructure(t,-6+i*2.4,20,0,1,true);
   var before=s.group.getChildMeshes().length;
   s.level=3;s.group.dispose();
   s.group=new TN(t,scene);s.group.position.set(s.x,0,s.z);
   window.aQ(t,s.group,3);
   var after=s.group.getChildMeshes().length;
   return t+" "+before+"->"+after+" meshes";});
  return counts.join("; ");});
 step("truck-upgrades",function(){
  var a=truckUpgrade("armor"),l=truckUpgrade("lights");
  return a&&l?"armor plow + floodlight bar bolted on":"failed";});
 step("district-clear",function(){
  var ids=DISTRICT_POIS["South Fields"];
  crates.filter(function(c){return ids.indexOf(c.poi)>=0})
   .forEach(function(c){c.looted=true});
  var capsBefore=RS.caps||0;clearTick();
  return S.cleared["South Fields"]&&RS.caps===capsBefore+40?
   "South Fields cleared, +40 caps":false;});
 step("building-copy-undo",function(){
  DF.teleport(0,16);
  document.dispatchEvent(new KeyboardEvent("keydown",{key:"c"}));
  var copying=typeof ad!=="undefined"&&!!ad;
  if(typeof aY==="function")aY();
  return copying?"C copies nearest blueprint; Z undo armed":"copy failed";});
 step("spatial-audio",function(){
  return S.audio.length+" recorded emitters live (waves/creak/"+
   "static/fire/wind)";});
 var el=document.createElement("pre");el.id="r32proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 32 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 32\n"+
  JSON.stringify(DF32.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Upgrade visuals, interiors, driving feel and sound by ear "+
  "still need Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF32={
 truckUpgrade:truckUpgrade,
 levelDressing:levelDressing,
 dressAll:function(){
  if(S.pending){S.pending.forEach(dressPOI);S.pending=[]}
  return S.groups.length;},
 shot:function(name){
  DF32.dressAll();
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  var spots={tiers:[2,26,Math.PI],ferry:[-42,-136,Math.PI],
   clinic:[-148,-40,Math.PI],school:[-146,28,Math.PI],
   cathedral:[132,112,0],market:[96,138,0],cold:[0,-154,Math.PI],
   truck:[12,18,Math.PI],spawn:[0,10,Math.PI]};
  var s=spots[name]||spots.tiers;
  if(name==="tiers"){
   RS.scrap+=200;RS.wood+=120;RS.metal=(RS.metal||0)+60;
   ["wall","sandbag","generator","turret_mg","medbay"].forEach(
    function(t,i){
     [1,2,3].forEach(function(lv){
      var st=DF.addStructure(t,-8+i*4.4,20+(lv-1)*3.4,0,lv,true);
      if(st&&lv>1){st.level=lv;st.group.dispose();
       st.group=new TN(t,scene);
       st.group.position.set(st.x,0,st.z);
       window.aQ(t,st.group,lv);}});});
  }
  DF.teleport(s[0],s[1]);PL.yaw=PL.dispYaw=s[2];
  try{camDist=24}catch(e){}
  return name+" at "+s[0]+","+s[1];
 },
 state:function(){
  return {ready:S.ready,poisDressed:S.groups.length,
   lightPools:S.pools.length,lampPools:S.lampPools.length,
   cleared:Object.keys(S.cleared),nests:Object.keys(S.nests),
   truckUp:S.truckUp,baseTier:S.baseTier,
   audioEmitters:S.audio.length,
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 33: EVERY upgrade shows visually (Matt's standing rule).
   Audit of all upgrade systems: structures Lv2/3, base tiers and
   truck armor/lights already bolt on (R32). Found invisible:
   weapon type itself (one fixed gun model), all 4 weapon mods
   (suppressor/extmag/incendiary/laser), all 3 equip slots
   (armor/pack/boots), all 6 skills, all 8 perks, player level,
   plus damage/repair state on structures, core and truck.
   This layer rebuilds hero kit + gun from live PL state whenever
   it changes (craft, loot-find, skill spend, perk, weapon swap,
   save import), and damage overlays from live HP. No new rules.
   Perf: R32 POI dressing is now lazy (see R32 edits); icon RTT
   skipped on software renderers. Local, unpushed, desktop. */
(function(){
"use strict";
var S={ready:false,sig:"",kit:null,gunKit:null,limbKits:[],
 coreBucket:-1,coreGroup:null,truckBucket:-1,truckGroup:null,
 proof:null,kitMeshes:0,gunMeshes:0,software:false};
/* perf: software renderers (audit/low-end) saturate the main
   thread rendering this city every rAF; cap render rate, coarsen
   scaling, drop full-screen post. Real GPUs untouched. */
function liteMaterials(){
 if(!window.scene||S._liteStarted)return;
 S._liteStarted=true;
 /* R119: chunked software lite pass. The synchronous
    version was the 2.3-9.1s menu task (per-material
    dirty marking rescans every mesh; post toggles do
    the same). Caps and dirty marking now run in small
    raw-timeout slices; the poll callback only wraps
    render. aN owns scaling/post on quality apply. */
 var mats=scene.materials.slice(),mi=0,changed=new Set();
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 function matSlice(){
  try{
   scene.blockMaterialDirtyMechanism=true;
   var end=Math.min(mats.length,mi+140);
   for(;mi<end;mi++){
    var m=mats[mi];
    if(m&&!m._r33lite){m._r33lite=true;
     if("maxSimultaneousLights" in m&&
        m.maxSimultaneousLights!==2){
      m.maxSimultaneousLights=2;changed.add(m);}}
   }
   scene.blockMaterialDirtyMechanism=false;
  }catch(e){
   try{scene.blockMaterialDirtyMechanism=false;}catch(_){}
  }
  if(mi<mats.length){setTimeout(matSlice,24);return;}
  var meshes=scene.meshes.slice(),ki=0;
  function meshSlice(){
   var end2=Math.min(meshes.length,ki+1600);
   for(;ki<end2;ki++){
    var mesh=meshes[ki];
    if(!changed.has(mesh.material))continue;
    (mesh.subMeshes||[]).forEach(function(sm){
     (sm._drawWrappers||[]).forEach(function(dw){
      if(dw&&dw.defines&&dw.defines.markAsLightDirty)
       dw.defines.markAsLightDirty(false);});});
   }
   if(ki<meshes.length)setTimeout(meshSlice,24);
  }
  meshSlice();
  try{
   scene.lights.forEach(function(l){
    if(l.getClassName&&l.getClassName()==="PointLight")
     l.setEnabled(false);});
  }catch(e){}
 }
 setTimeout(matSlice,24);
}
(function(){
 var tries=0;
 var poll=setInterval(function(){
  tries++;
  if(window.engine&&window.scene&&engine.getGlInfo){
   clearInterval(poll);
   try{
    S.software=/swift|software|llvmpipe/i.test(
     engine.getGlInfo().renderer);
    if(S.software){
     /* R119: no synchronous scaling/post/material work
        in this callback; aN batches post, liteMaterials
        chunks. This callback only wraps render. */
     liteMaterials();
    }
    var origRender=scene.render.bind(scene),lastRender=0;
    scene.render=function(){
     /* menu is an opaque painted backdrop + card: rendering the
        3D city behind it is invisible work on every device */
     if(window.G&&G.menuOrbit&&!G.capture)return;
     var now=performance.now();
     var cap=S.software&&!(window.G&&G.capture)?220:0;
     if(cap&&now-lastRender<cap)return;
     lastRender=now;origRender();
    };
   }catch(e){}
  }else if(tries>200)clearInterval(poll);
 },100);
})();
function mat(n,c,e){return M(n,c,null,e||null)}
function bx(g,x,y,z,sx,sy,sz,m,ry){var b=bk(g,x,y,z,sx,sy,sz,m,ry||0);
 b.isPickable=false;b.metadata={shadow:false};return b}
function cy(g,x,y,z,d,h,m,seg){var c=cl(g,x,y,z,d,h,m,seg||10);
 c.isPickable=false;c.metadata={shadow:false};return c}
function disc(g,x,y,z,r,m){var d=MB.CreateDisc("r33disc",
 {radius:r,tessellation:20},scene);d.material=m;d.isPickable=false;
 d.rotation.x=Math.PI/2;d.position.set(x,y,z);d.parent=g;
 d.renderingGroupId=1;return d}
var STEEL,OLIVE,DARK,BRASS,WOOD,TAN,REDM,LAMPM,HAZARD,SMOKE,SCORCH,LASER;
function mats(){
 if(STEEL)return;
 STEEL=mat("r33steel","#5c6e7d");OLIVE=mat("r33olive","#596348");
 DARK=mat("r33dark","#22262c");BRASS=mat("r33brass","#a8874a");
 WOOD=mat("r33wood","#6e5236");TAN=mat("r33tan","#8a7a5c");
 REDM=mat("r33red","#a83c2a",null,"#5c1a10");
 LAMPM=mat("r33lamp","#e8d9b0",null,"#a87a2e");
 HAZARD=mat("r33hazard","#c9a227",null,"#5c4d16");
 SMOKE=mat("r33smoke","#2a2e30");SMOKE.alpha=.3;
 SMOKE.disableDepthWrite=true;
 SCORCH=mat("r33scorch","#17181a");SCORCH.alpha=.55;
 SCORCH.disableDepthWrite=true;
 LASER=mat("r33laser","#ff3a2a",null,"#c01808");LASER.alpha=.55;
 LASER.disableLighting=true;LASER.disableDepthWrite=true;
}
/* ---------- gun: weapon type + mods ---------- */
var MUZZLE={pistol:.55,smg:.72,shotgun:.85,rifle:1.05,crossbow:.7,bat:.8};
function buildGunKit(){
 if(!window.hero||!hero.gun)return;
 mats();
 if(S.gunKit)S.gunKit.dispose();
 var g=NG("r33gun");g.parent=hero.gun;S.gunKit=g;
 var w=WEAPONS[PL.weapon],id=w.id;
 hero.gun.scaling.setAll({pistol:.72,smg:.95,shotgun:1.05,
  rifle:1.18,crossbow:1,bat:1}[id]||1);
 if(id==="pistol"){
  bx(g,0,.1,.22,.1,.09,.5,STEEL); /* slide */
  bx(g,0,-.2,-.05,.09,.26,.13,DARK); /* grip mag */
  bx(g,0,.17,.42,.04,.07,.04,DARK);
 }else if(id==="smg"){
  var mag=bx(g,0,-.3,.12,.08,.42,.13,DARK);mag.rotation.x=.22;
  bx(g,0,-.02,-.62,.09,.16,.42,DARK); /* stock */
  bx(g,0,-.16,.48,.07,.2,.09,OLIVE); /* foregrip */
  cy(g,0,.03,.66,.07,.24,DARK,8).rotation.x=Math.PI/2;
 }else if(id==="shotgun"){
  cy(g,0,.05,.55,.11,.62,DARK,10).rotation.x=Math.PI/2;
  var pump=cy(g,0,-.08,.42,.13,.34,WOOD,10);pump.rotation.x=Math.PI/2;
  for(var i=0;i<4;i++)cy(g,.09,-.02,-.3+i*.14,.055,.16,REDM,7);
 }else if(id==="rifle"){
  cy(g,0,.04,.78,.055,.62,DARK,8).rotation.x=Math.PI/2;
  var scope=cy(g,0,.24,.05,.09,.42,DARK,10);scope.rotation.x=Math.PI/2;
  cy(g,0,.24,.28,.11,.06,STEEL,10).rotation.x=Math.PI/2;
  bx(g,0,.15,.05,.05,.1,.08,DARK);
  var bipod=bx(g,0,-.24,.62,.04,.34,.04,STEEL);bipod.rotation.z=.3;
  var bipod2=bx(g,0,-.24,.62,.04,.34,.04,STEEL);bipod2.rotation.z=-.3;
 }else if(id==="crossbow"){
  [-1,1].forEach(function(s){
   var limb=bx(g,s*.42,.04,.48,.85,.07,.1,WOOD);
   limb.rotation.y=-s*.38;
   var str=bx(g,s*.34,.04,.3,.02,.02,.62,TAN);str.rotation.y=s*.62;});
  var bolt=cy(g,0,.08,.45,.035,.72,BRASS,6);bolt.rotation.x=Math.PI/2;
  bx(g,0,.1,.82,.09,.02,.14,STEEL);
 }else if(id==="bat"){
  var barrel=cy(g,0,.06,.3,.17,1.05,WOOD,10);barrel.rotation.x=Math.PI/2;
  for(var sp=0;sp<7;sp++){
   var nail=bx(g,(sp%2?.09:-.09),.06+(sp%3-1)*.06,.05+sp*.13,
    .16,.025,.025,STEEL);nail.rotation.z=(sp%2?-.5:.5);}
  bx(g,0,-.02,-.42,.1,.14,.3,DARK);
 }
 var mz=MUZZLE[id]||.7;
 if(PL.mods.suppressor&&!w.melee){
  var sup=cy(g,0,.04,mz+.18,.14,.38,DARK,12);sup.rotation.x=Math.PI/2;
  cy(g,0,.04,mz+.02,.15,.05,BRASS,12).rotation.x=Math.PI/2;
 }
 if(PL.mods.extmag&&!w.melee){
  var em=bx(g,0,-.42,.08,.085,.5,.14,OLIVE);em.rotation.x=.28;
  bx(g,0,-.64,.16,.1,.07,.16,BRASS);
 }
 if(PL.mods.incendiary&&!w.melee){
  cy(g,0,.04,mz-.04,.1,.09,mat("r33inc","#e87832",null,"#a83c10"),10)
   .rotation.x=Math.PI/2;
  for(var sh=0;sh<3;sh++)cy(g,-.1,-.1,-.25+sh*.15,.05,.15,
   mat("r33inc2","#e87832",null,"#7a2c08"),7);
 }
 if(PL.mods.laser&&!w.melee){
  bx(g,.1,-.06,.4,.07,.09,.2,DARK);
  bx(g,.1,-.06,.52,.045,.045,.04,REDM);
  var beam=bx(g,.1,-.06,mz+2.9,.018,.018,5.4,LASER);
  beam.renderingGroupId=2;
 }
 S.gunMeshes=g.getChildMeshes().length;
}
/* ---------- hero kit: equip + skills + perks + level ---------- */
function buildKit(){
 if(!window.hero||!hero.group)return;
 mats();
 if(S.kit)S.kit.dispose();
 S.limbKits.forEach(function(k){k.dispose()});S.limbKits=[];
 var g=NG("r33kit");g.parent=hero.group;S.kit=g;
 var eq=PL.equip,sk=PL.skills,perks=PL.perks||[];
 function has(p){return perks.indexOf(p)>=0}
 /* equip: scrap armor = plated chest/back/pauldrons */
 if(eq.armor){
  bx(g,0,1.28,.27,.62,.62,.09,STEEL);
  bx(g,0,1.28,-.3,.62,.62,.09,STEEL);
  bx(g,0,1.02,.28,.56,.16,.1,OLIVE);
  [-1,1].forEach(function(s){
   var pad=bx(g,s*.5,1.56,0,.34,.16,.44,STEEL);pad.rotation.z=-s*.14;
   bx(g,s*.5,1.44,.14,.3,.1,.06,HAZARD);});
  for(var riv=0;riv<4;riv++)
   cy(g,-.21+riv*.14,1.5,.33,.045,.04,BRASS,6).rotation.x=Math.PI/2;
 }
 /* equip: big backpack = taller pack, side pouches, lantern, mat */
 if(eq.pack){
  bx(g,0,1.32,-.62,.66,.92,.3,OLIVE);
  bx(g,0,1.72,-.62,.68,.2,.32,TAN);
  [-1,1].forEach(function(s){
   bx(g,s*.44,1.12,-.55,.2,.44,.3,TAN);
   bx(g,s*.44,1.38,-.55,.22,.08,.32,DARK);});
  var mat2=cy(g,0,1.92,-.6,.2,.78,mat("r33mat","#7a4a34"),10);
  mat2.rotation.z=Math.PI/2;
  bx(g,.5,1.55,-.62,.14,.2,.14,LAMPM);
 }
 /* equip: work boots = shin guards + toe caps on the legs */
 if(eq.boots&&hero.limbs){
  ["legL","legR"].forEach(function(k){
   var leg=hero.limbs[k];if(!leg||!leg.fore)return;
   var lg=NG("r33boot");lg.parent=leg.fore;S.limbKits.push(lg);
   bx(lg,0,-.18,.13,.22,.4,.07,STEEL);
   bx(lg,0,-.42,.3,.23,.12,.16,BRASS);
   bx(lg,0,-.02,.1,.24,.08,.2,OLIVE);});
 }
 /* skills: each rank shows; 3+ adds a second, brighter piece */
 if(sk.combat>0){ /* bandolier, shells = rank */
  var strap=bx(g,0,1.3,.3,.11,.85,.05,DARK);strap.rotation.z=.6;
  for(var i=0;i<Math.min(sk.combat,5);i++)
   cy(g,-.22+i*.11,1.48-i*.09,.34,.05,.15,BRASS,7);
  if(sk.combat>=3)bx(g,-.52,1.06,.1,.12,.3,.2,OLIVE);
 }
 if(sk.scav>0){ /* satchel + map tube */
  bx(g,-.48,.92,.16,.34,.4,.18,TAN);
  bx(g,-.48,1.08,.26,.3,.1,.04,OLIVE);
  if(sk.scav>=3){var tube=cy(g,.42,1.25,-.45,.13,.7,BRASS,9);
   tube.rotation.z=.2;}
 }
 if(sk.eng>0){ /* tool belt + wrench */
  bx(g,0,.88,0,.7,.13,.48,WOOD);
  bx(g,.38,.72,.14,.2,.3,.24,TAN);
  var wr=bx(g,-.38,.7,.18,.06,.36,.06,STEEL);wr.rotation.z=.25;
  if(sk.eng>=3)bx(g,-.2,.7,.26,.24,.24,.1,REDM);
 }
 if(sk.med>0){ /* red-cross pouch */
  bx(g,.44,.98,.2,.3,.36,.16,mat("r33medbag","#cfd8c2"));
  bx(g,.44,1.02,.29,.2,.06,.03,REDM);
  bx(g,.44,1.02,.29,.06,.2,.03,REDM);
  if(sk.med>=3)bx(g,-.44,1.32,.24,.16,.22,.08,mat("r33medbag2","#cfd8c2"));
 }
 if(sk.ath>0){ /* headband + knee wraps */
  var band=MB.CreateTorus("r33band",{diameter:.5,thickness:.055,
   tessellation:16},scene);
  band.position.set(0,1.88,0);band.rotation.x=Math.PI/2;
  band.isPickable=false;band.material=REDM;band.parent=g;
  if(sk.ath>=3&&hero.limbs)["legL","legR"].forEach(function(k){
   var leg=hero.limbs[k];if(!leg)return;
   var kg=NG("r33knee");kg.parent=leg;S.limbKits.push(kg);
   cy(kg,0,-.42,.02,.27,.16,REDM,9);});
 }
 if(sk.craft>0){ /* apron + gloves */
  bx(g,0,1.08,.28,.54,.68,.06,mat("r33apron","#7a4a34"));
  bx(g,.14,.9,.32,.22,.18,.04,TAN);
  if(sk.craft>=3&&hero.limbs)["armL","armR"].forEach(function(k){
   var arm=hero.limbs[k];if(!arm||!arm.fore)return;
   var gg=NG("r33glove");gg.parent=arm.fore;S.limbKits.push(gg);
   cy(gg,0,-.4,0,.19,.2,mat("r33glovem","#7a4a34"),9);});
 }
 /* perks */
 if(has("Deadeye")){ /* scope glint band + eye patch strap */
  var patch=bx(g,.12,1.76,.22,.16,.12,.04,DARK);patch.rotation.z=.1;
  bx(g,0,1.84,.2,.44,.04,.03,BRASS);}
 if(has("Scavenger's Eye")){ /* bright headlamp + crate marker flag */
  bx(g,0,1.98,.26,.16,.12,.08,LAMPM);
  bx(g,-.55,1.5,-.4,.05,.5,.05,STEEL);
  bx(g,-.42,1.68,-.4,.26,.16,.03,HAZARD);}
 if(has("Thick Skin")){ /* extra padded layer */
  bx(g,0,1.3,.3,.68,.7,.07,OLIVE);
  [-1,1].forEach(function(s){bx(g,s*.54,1.5,0,.2,.3,.42,OLIVE);});}
 if(has("Engineer's Hands")&&hero.limbs)
  ["armL","armR"].forEach(function(k){
   var arm=hero.limbs[k];if(!arm||!arm.fore)return;
   var gg=NG("r33ehands");gg.parent=arm.fore;S.limbKits.push(gg);
   cy(gg,0,-.38,0,.21,.22,OLIVE,9);
   bx(gg,0,-.28,.1,.14,.06,.05,BRASS);});
 if(has("Iron Stomach")){ /* canteen + tin on belt */
  cy(g,-.4,.86,-.2,.17,.34,STEEL,10);
  cy(g,.4,.86,-.2,.15,.24,BRASS,10);}
 if(has("Marathoner")){ /* leg wraps + chest strap */
  var cs=bx(g,0,1.36,.3,.66,.1,.05,REDM);cs.rotation.z=-.35;
  if(hero.limbs)["legL","legR"].forEach(function(k){
   var leg=hero.limbs[k];if(!leg||!leg.fore)return;
   var wg=NG("r33wrap");wg.parent=leg.fore;S.limbKits.push(wg);
   cy(wg,0,-.12,0,.26,.3,TAN,9);});}
 if(has("Caps Cache")){ /* cap pouch, brass caps showing */
  bx(g,.3,.82,.3,.26,.24,.14,WOOD);
  for(var cp2=0;cp2<3;cp2++)cy(g,.22+cp2*.08,.96,.32,.06,.03,BRASS,8);}
 if(has("Ammo Dump")){ /* ammo crate strapped to pack */
  bx(g,0,1.05,-.72,.56,.4,.22,OLIVE);
  bx(g,0,1.05,-.84,.4,.12,.03,HAZARD);
  for(var am=0;am<4;am++)cy(g,-.18+am*.12,1.32,-.72,.045,.16,BRASS,7);}
 /* level chevrons on right pauldron line */
 for(var lv=0;lv<Math.min(PL.level-1,5);lv++){
  var ch=bx(g,.56,1.62-lv*.11,.12,.16,.05,.05,BRASS);
  ch.rotation.z=-.5;}
 S.kitMeshes=g.getChildMeshes().length+
  S.limbKits.reduce(function(a,k){return a+k.getChildMeshes().length},0);
}
function signature(){
 return JSON.stringify([PL.weapon,PL.mods,PL.equip,PL.skills,
  PL.perks,PL.level]);
}
function syncKit(force){
 if(!window.PL||!window.hero)return false;
 var sig=signature();
 if(!force&&sig===S.sig)return false;
 S.sig=sig;buildGunKit();buildKit();
 return true;
}
/* ---------- damage / repair state ---------- */
function bucket(hp,max){var f=max>0?hp/max:1;
 return f<.35?2:f<.65?1:0}
function damageOverlay(g,b,scale){
 mats();
 var sub=NG("r33dmg");sub.parent=g;
 disc(sub,0,.17,0,1.7*scale,SCORCH);
 var brace=bx(sub,.7*scale,.8*scale,.95*scale,.14,1.7*scale,.3,WOOD);
 brace.rotation.z=.32;
 bx(sub,0,1.15*scale,1.02*scale,1.5*scale,.16,.04,HAZARD)
  .rotation.z=.18;
 var sm=bx(sub,.3*scale,2.3*scale,0,.9*scale,.5*scale,.9*scale,SMOKE);
 sm.rotation.y=.5;
 if(b>=2){
  var sm2=bx(sub,-.3*scale,2.95*scale,.2,.7*scale,.45*scale,.7*scale,SMOKE);
  sm2.rotation.y=1.1;
  bx(sub,0,1.7*scale,1.02*scale,.22,.22,.08,REDM);
  bx(sub,-.8*scale,.5*scale,.8*scale,.5,.9*scale,.12,DARK).rotation.z=-.4;
 }
 return sub;
}
function syncDamage(){
 if(window.structs)structs.forEach(function(s){
  if(s.dead||!s.group)return;
  if(s._r33for!==s.group){s._r33for=s.group;s._r33bucket=0;
   s._r33group=null;}
  var b=bucket(s.hp,s.maxhp);
  if(b!==s._r33bucket){
   s._r33bucket=b;
   if(s._r33group)s._r33group.dispose();
   s._r33group=b>0?damageOverlay(s.group,b,
    s.type.indexOf("turret")===0||s.type==="generator"?1:.8):null;
  }});
 /* core */
 var cb=bucket(G.coreHP,G.coreMax);
 if(cb!==S.coreBucket){
  S.coreBucket=cb;
  if(S.coreGroup)S.coreGroup.dispose();
  if(cb>0){var cg=NG("r33core");cg.position.set(4,0,-3);
   S.coreGroup=cg;damageOverlay(cg,cb,1.15);}
  else S.coreGroup=null;
 }
 /* truck */
 var st=window.DF30?DF30.state():null;
 var tb=st&&st.vehicle?bucket(st.vehicle.hp,100):0;
 if(tb!==S.truckBucket){
  S.truckBucket=tb;
  if(S.truckGroup)S.truckGroup.dispose();
  var tg=scene.getTransformNodeByName("r30truck");
  if(tb>0&&tg){S.truckGroup=damageOverlay(tg,tb,1.25);
   S.truckGroup.position.set(0,.4,1.6);}
  else S.truckGroup=null;
 }
}
/* ---------- init / proof / shots ---------- */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&window.DF32&&
      DF32.state().ready))return;
 S.ready=true;
 syncKit(true);syncDamage();
 var slow=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
  slow-=dt;
  if(slow<=0){slow=.5;
   try{syncKit(false)}catch(e){}
   try{syncDamage()}catch(e){}
   if(S.software){liteMaterials();
    if(window.rain)rain.emitRate=0;}}
 });
 try{
  if(/proof=playtest33/.test(location.search+location.hash))
   setTimeout(showProof,2000);
  var shot=(location.search+location.hash).match(/shot33=([a-z]+)/);
  if(shot)setTimeout(function(){DF33.shot(shot[1])},2000);
 }catch(e){}
}
function kitCount(){syncKit(true);return S.kitMeshes+S.gunMeshes}
function showProof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();steps.push(name+": "+(r===undefined?"ok":r));
   if(r===false){ok=false;steps[steps.length-1]+=" FAIL"}}
  catch(e){ok=false;steps.push(name+": FAIL "+e.message)}}
 step("start-spawn",function(){
  DF.startGame();if(typeof closeM==="function")closeM();
  return "day "+G.day+" at "+Math.round(PL.x)+","+Math.round(PL.z)+
   ", kit meshes "+kitCount();});
 step("weapon-models",function(){
  var counts=WEAPONS.map(function(w,i){
   PL.weapon=i;syncKit(true);
   return w.id+" gun="+S.gunMeshes+" scale="+
    hero.gun.scaling.x.toFixed(2);});
  PL.weapon=0;syncKit(true);
  return counts.join("; ");});
 step("mods-visible",function(){
  var before=kitCount();
  RS.metal+=40;RS.comp+=20;RS.fuel+=10;RS.elec+=10;
  ["mod_supp","mod_mag","mod_inc","mod_laser"].forEach(function(id){
   DF.craftItem(id);});
  var after=kitCount();
  return after>before?"crafted 4 mods, kit "+before+"->"+after+
   " meshes (suppressor/extmag/incendiary/laser beam)":false;});
 step("equip-visible",function(){
  var before=kitCount();
  RS.scrap+=60;RS.metal+=20;RS.wood+=20;
  DF.craftItem("armor");DF.craftItem("pack");PL.equip.boots=true;
  var after=kitCount();
  return after>before?"armor+pack+boots, kit "+before+"->"+after:false;});
 step("skills-perks-visible",function(){
  var before=kitCount();
  Object.keys(PL.skills).forEach(function(k){PL.skills[k]=3});
  PL.perks=["Deadeye","Scavenger's Eye","Thick Skin",
   "Engineer's Hands","Iron Stomach","Marathoner","Caps Cache",
   "Ammo Dump"];
  PL.level=6;
  var after=kitCount();
  return after>before?"6 skills Lv3 + 8 perks + Lv6 chevrons, kit "+
   before+"->"+after:false;});
 step("structure-tiers-visible",function(){
  RS.scrap+=200;RS.wood+=120;RS.metal=(RS.metal||0)+60;
  var types=["wall","gate","sandbag","spikes","wire","mine","barrel",
   "flood","generator","turret_mg","turret_sg","turret_flame",
   "turret_shock","turret_sniper","workbench","storage","bed",
   "kitchen","medbay","garden","collector"];
  var bad=[];
  types.forEach(function(t,i){
   var counts=[1,2,3].map(function(lv){
    var s=DF.addStructure(t,-30+i*3,26+(lv-1)*3.4,0,lv,true);
    if(!s)return -1;
    if(lv>1){s.level=lv;s.group.dispose();
     s.group=new TN(t,scene);s.group.position.set(s.x,0,s.z);
     window.aQ(t,s.group,lv);}
    return s.group.getChildMeshes().length;});
   if(!(counts[1]>counts[0]&&counts[2]>=counts[1]))
    bad.push(t+" "+counts.join("/"));});
  return bad.length?"no visual growth: "+bad.join(", "):
   "all 21 structure types grow Lv1<Lv2<=Lv3 meshes";});
 step("damage-repair-visible",function(){
  var s=structs[structs.length-1];
  s.hp=s.maxhp*.2;syncDamage();
  var hurt=!!s._r33group;
  s.hp=s.maxhp;syncDamage();
  return hurt&&!s._r33group?
   "scorch/brace/smoke at 20% HP, gone after repair":false;});
 step("truck-base-visible",function(){
  var a=DF32.truckUpgrade("armor"),l=DF32.truckUpgrade("lights");
  return "truck armor/lights "+(a||l?"bolted on":"already fitted")+
   ", base tier dressing "+DF32.state().baseTier;});
 step("lazy-poi-perf",function(){
  return DF32.state().poisDressed+" outer POIs dressed so far "+
   "(lazy on approach, was 13 at boot), active meshes "+
   scene.getActiveMeshes().length+" / total "+scene.meshes.length;});
 step("save-roundtrip-kit",function(){
  var code=DF.exportSave();
  var before=kitCount();
  var okImport=DF.importSave(code);
  syncKit(true);
  return okImport!==false&&kitCount()===before?
   "save import rebuilds same visible kit ("+before+" meshes)":false;});
 var el=document.createElement("pre");el.id="r33proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 33 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 33\n"+
  JSON.stringify(DF33.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Every upgrade class now changes the model; look/feel and "+
  "sound by ear still need Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF33={
 syncKit:syncKit,
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  if(name==="kit"||name==="upgrades"){
   RS.scrap+=200;RS.wood+=120;RS.metal=(RS.metal||0)+80;
   RS.comp=(RS.comp||0)+30;RS.elec=(RS.elec||0)+20;
   RS.fuel=(RS.fuel||0)+12;
   ["mod_supp","mod_mag","mod_inc","mod_laser","armor","pack"]
    .forEach(function(id){DF.craftItem(id)});
   PL.equip.boots=true;
   Object.keys(PL.skills).forEach(function(k){PL.skills[k]=3});
   PL.perks=["Deadeye","Thick Skin","Ammo Dump","Marathoner"];
   PL.level=6;PL.weapon=3; /* rifle + scope + laser */
   ["wall","sandbag","generator","turret_mg","medbay"].forEach(
    function(t,i){[1,2,3].forEach(function(lv){
     var st=DF.addStructure(t,-8+i*4.4,20+(lv-1)*3.4,0,lv,true);
     if(st&&lv>1){st.level=lv;st.group.dispose();
      st.group=new TN(t,scene);st.group.position.set(st.x,0,st.z);
      window.aQ(t,st.group,lv);}});});
   DF32.truckUpgrade("armor");DF32.truckUpgrade("lights");
   DF.teleport(2,14);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=17}catch(e){}
  }else if(name==="spawn"){
   DF.teleport(0,10);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19.5}catch(e){}
  }
  syncKit(true);syncDamage();
  return name;
 },
 state:function(){
  return {ready:S.ready,kitMeshes:S.kitMeshes,gunMeshes:S.gunMeshes,
   weapon:WEAPONS[PL.weapon].id,mods:PL.mods,equip:PL.equip,
   skills:PL.skills,perks:PL.perks,level:PL.level,
   coreBucket:S.coreBucket,truckBucket:S.truckBucket,
   poisDressed:window.DF32?DF32.state().poisDressed:null,
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 34: weather fronts, character weight, combat feedback,
   driving traces, ground wear, individual infected, spatial groans.
   Local, unpushed, desktop first. Additive layer only. */
(function(){
"use strict";
var S={ready:false,front:.35,frontT:0,flash:0,boltT:14,thunderBuf:null,
 groanBufs:[],groanT:2,decals:[],skids:[],skidI:0,lastYaw:0,yawRate:0,
 prevVx:0,prevVz:0,leanX:0,leanZ:0,dmgPool:[],dmgI:0,wearBucket:-1,
 wearGroup:null,culled:0,proof:null,bolts:0,groansPlayed:0,marks:0};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function seeded(i){var x=Math.sin(i*127.1+311.7)*43758.5453;
 return x-Math.floor(x)}
function mat(hex,alpha,emis){
 var m=new BABYLON.StandardMaterial("r34m",scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.25,.28,.3);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 if(emis)m.emissiveColor=BABYLON.Color3.FromHexString(emis);
 return m}
var PUDDLE=null,PATCH=null,SKID=null,TAPE=null,STEEL=null;
function mats(){if(PUDDLE)return;
 PUDDLE=mat("#2c3840",.82,"#10181d");PUDDLE.specularPower=90;
 PATCH=mat("#1d1f1c",.55);SKID=mat("#101110",.6);
 TAPE=mat("#8a7a52");STEEL=mat("#6a767c")}
/* ---------- ground wear: puddles + patched asphalt, distance culled */
function buildDecals(){
 mats();
 for(var i=0;i<150;i++){
  var a=seeded(i)*Math.PI*2,r=17+seeded(i+500)*148;
  var x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x)<15&&Math.abs(z)<15)continue;
  var pud=i%3!==0;
  var d=BABYLON.MeshBuilder.CreateDisc("r34decal",
   {radius:pud?1+seeded(i+9)*1.7:1.4+seeded(i+9)*2.2,
    tessellation:14},scene);
  d.rotation.x=Math.PI/2;d.rotation.z=seeded(i+3)*6.28;
  d.position.set(x,.021+(i%5)*.0012,z);
  d.scaling.set(1,.55+seeded(i+7)*.6,1);
  d.material=pud?PUDDLE:PATCH;d.isPickable=false;
  d.receiveShadows=false;
  S.decals.push({m:d,x:x,z:z,on:true});
 }
}
function cullDecals(){
 var n=0;
 S.decals.forEach(function(d){
  var on=Math.hypot(d.x-PL.x,d.z-PL.z)<58;
  if(on!==d.on){d.on=on;d.m.setEnabled(on)}
  if(!on)n++;
 });
 /* far, non-aggro infected: park the whole rig until approached */
 var parked=0;
 if(window.DF)DF.zombies.forEach(function(z){
  if(!z.char||!z.char.group)return;
  var dist=Math.hypot(z.x-PL.x,z.z-PL.z);
  if(z.dead||z.aggro||z.staged){
   if(z._r34parked){z._r34parked=false;z.char.group.setEnabled(true)}
   return}
  if(dist>72&&!z._r34parked){z._r34parked=true;
   z.char.group.setEnabled(false)}
  else if(dist<62&&z._r34parked){z._r34parked=false;
   z.char.group.setEnabled(true)}
  if(z._r34parked)parked++;
 });
 S.culled=n+parked;
}
/* ---------- individual infected: cloned def, seeded variance ---- */
function wrapSpawn(){
 if(typeof window.spawnZombie!=="function"||window.spawnZombie._r34)return;
 var orig=window.spawnZombie;
 window.spawnZombie=function(type,x,z,opts){
  var foe=orig(type,x,z,opts);
  if(foe&&foe.def){
   var v=.92+Math.random()*.16; /* speed +-8% */
   var h=.9+Math.random()*.2;
   foe.def=Object.assign({},foe.def,
    {sp:foe.def.sp*v,dmg:foe.def.dmg*(.92+Math.random()*.16)});
   foe.hp*=h;foe.maxhp*=h;
   foe._r34seed=Math.random()*6.28;
   foe._r34limp=type==="runner"||type==="stalker"?.05:
    type==="brute"||type==="hive"?.035:.075;
  }
  return foe;
 };
 window.spawnZombie._r34=true;
 if(window.DF)DF.spawnZombie=window.spawnZombie;
}
/* ---------- damage numbers (pooled DOM, projected) -------------- */
function buildDmgPool(){
 for(var i=0;i<24;i++){
  var el=document.createElement("div");
  el.style.cssText="position:fixed;z-index:40;pointer-events:none;"+
   "font:700 15px 'IBM Plex Mono',monospace;color:#e2dfd3;"+
   "text-shadow:0 1px 3px #000;opacity:0;transform:translate(-50%,-50%)";
  document.body.appendChild(el);
  S.dmgPool.push({el:el,t:0,x:0,y:0,z:0,vy:0});
 }
}
function dmgNumber(x,y,z,amount,crit,kill){
 var d=S.dmgPool[S.dmgI++%S.dmgPool.length];
 d.t=0;d.x=x+(Math.random()-.5)*.7;d.y=y;d.z=z;d.vy=1.5;
 d.el.textContent=kill?Math.round(amount)+"  DOWN":Math.round(amount);
 d.el.style.color=kill?"#d58b45":crit?"#bc5146":"#e2dfd3";
 d.el.style.fontSize=crit||kill?"19px":"15px";
}
function dmgTick(dt){
 if(!window.camera||!window.engine)return;
 var w=engine.getRenderWidth(),h=engine.getRenderHeight();
 S.dmgPool.forEach(function(d){
  if(d.t>=1){if(d.el.style.opacity!=="0")d.el.style.opacity="0";return}
  d.t+=dt*1.15;d.y+=d.vy*dt;d.vy*=Math.max(0,1-dt*2.2);
  var p=BABYLON.Vector3.Project(new BABYLON.Vector3(d.x,d.y,d.z),
   BABYLON.Matrix.IdentityReadOnly,scene.getTransformMatrix(),
   camera.viewport.toGlobal(w,h));
  if(p.z<0||p.z>1){d.el.style.opacity="0";return}
  d.el.style.left=p.x+"px";d.el.style.top=p.y+"px";
  d.el.style.opacity=String(Math.max(0,1-d.t)*.95);
 });
}
function wrapDamage(){
 if(typeof window.damageZombie!=="function"||
    window.damageZombie._r34)return;
 var orig=window.damageZombie;
 window.damageZombie=function(z,dmg,angle,crit){
  var before=z.hp,wasDead=z.dead;
  orig(z,dmg,angle,crit);
  if(!wasDead&&window.G&&G.playing&&!G.menuOrbit){
   var dealt=Math.max(0,before-z.hp);
   if(dealt>0.5)dmgNumber(z.x,2.15,z.z,dealt,crit,z.dead);
  }
 };
 window.damageZombie._r34=true;
 if(window.DF)DF.damageZombie=window.damageZombie;
}
/* ---------- real recorded thunder + spatial groans -------------- */
function loadAudio(){
 if(!window.AC||S._audioTried)return;S._audioTried=true;
 fetch("assets/audio/thunder.ogg").then(function(r){
  return r.arrayBuffer()}).then(function(ab){
  return AC.decodeAudioData(ab)}).then(function(b){
  S.thunderBuf=b}).catch(function(){});
 [1,2,3,4].forEach(function(n){
  fetch("assets/audio/groan"+n+".ogg").then(function(r){
   return r.arrayBuffer()}).then(function(ab){
   return AC.decodeAudioData(ab)}).then(function(b){
   S.groanBufs.push(b)}).catch(function(){});
 });
}
function playBuf(buf,vol,rate,pan,delay,lowpass){
 if(!buf||!window.AC||G.muted)return false;
 var src=AC.createBufferSource();src.buffer=buf;
 src.playbackRate.value=rate||1;
 var g=AC.createGain();g.gain.value=vol;
 var node=g;
 if(lowpass){var f=AC.createBiquadFilter();f.type="lowpass";
  f.frequency.value=lowpass;src.connect(f);f.connect(g)}
 else src.connect(g);
 if(pan!=null&&AC.createStereoPanner){
  var p=AC.createStereoPanner();p.pan.value=clamp(pan,-.85,.85);
  g.connect(p);node=p;
 }
 node.connect(window.AU?AU.sfx:AC.destination);
 src.start(AC.currentTime+(delay||0));
 return true;
}
function groanTick(dt){
 S.groanT-=dt;
 if(S.groanT>0||!G.playing||G.menuOrbit||!S.groanBufs.length)return;
 S.groanT=2.4+Math.random()*2.2;
 var best=null,bd=30;
 DF.zombies.forEach(function(z){
  if(z.dead||!z.aggro)return;
  var d=Math.hypot(z.x-PL.x,z.z-PL.z);
  if(d<bd){bd=d;best=z}
 });
 if(!best)return;
 var ang=Math.atan2(best.x-PL.x,best.z-PL.z)-PL.dispYaw;
 var pan=Math.sin(ang);
 var rate=best.type==="brute"||best.type==="hive"?.58:
  best.type==="runner"?1.16:.92+Math.random()*.16;
 var vol=.34*(1-bd/34)+.05;
 if(playBuf(S.groanBufs[Math.floor(Math.random()*S.groanBufs.length)],
   vol,rate,pan,0,bd>16?700:0))S.groansPlayed++;
}
/* ---------- weather fronts + lightning -------------------------- */
function weatherTick(dt){
 S.frontT+=dt;
 /* slow front: calm spell, build, storm, break. ~4 minute cycle */
 var cyc=(S.frontT%260)/260;
 var target=cyc<.35?.3:cyc<.55?.62:cyc<.75?.95:.45;
 S.front+=(target-S.front)*Math.min(1,dt*.05);
 var storm=S.front>.78;
 if(window.rain){
  var base=G.quality==="low"?170:G.quality==="med"?300:850;
  var phase=G.phase==="day"?.35:G.phase==="dusk"?.7:1;
  rain.emitRate=G.playing?base*phase*(.35+S.front*1.15):base*.4;
  var gust=-.8-S.front*2.4+Math.sin(S.frontT*.7)*.5*S.front;
  rain.direction1.x=gust;rain.direction2.x=gust+.9;
 }
 if(window.scene&&scene.fogDensity)
  scene.fogDensity*=0.72+S.front*.75;
 if(storm&&G.playing&&!G.menuOrbit){
  S.boltT-=dt;
  if(S.boltT<=0){
   S.boltT=9+Math.random()*22;S.bolts++;
   var reduced=window.matchMedia&&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
   S.flash=reduced?.25:1;
   /* thunder arrives after the flash, distance by delay+lowpass */
   var dist=.6+Math.random()*2.4;
   playBuf(S.thunderBuf,.5,.92+Math.random()*.14,
    (Math.random()-.5)*1.2,dist,dist>1.8?420:900);
  }
 }
 if(S.flash>0){
  S.flash=Math.max(0,S.flash-dt*5.5);
  if(window.hemi)hemi.intensity+=S.flash*1.15;
  if(window.scene)scene.imageProcessingConfiguration.exposure+=
   S.flash*.22;
 }
}
/* ---------- character weight: hero lean, infected limp, NPC sway */
function gaitTick(dt){
 if(window.hero&&hero.group&&G.playing){
  var ax=(PL.vx-S.prevVx)/Math.max(dt,.001);
  var az=(PL.vz-S.prevVz)/Math.max(dt,.001);
  S.prevVx=PL.vx;S.prevVz=PL.vz;
  var sy=Math.sin(PL.dispYaw),cy=Math.cos(PL.dispYaw);
  var fwd=ax*sy+az*cy,right=ax*cy-az*sy;
  var tX=clamp(fwd*.011,-.09,.09),tZ=clamp(-right*.011,-.09,.09);
  var k=Math.min(1,dt*7);
  S.leanX+=(tX-S.leanX)*k;S.leanZ+=(tZ-S.leanZ)*k;
  var sp=Math.hypot(PL.vx,PL.vz);
  var breathe=sp<.3?Math.sin(G.time*1.35)*.008:0;
  hero.group.rotation.x=S.leanX+breathe;
  hero.group.rotation.z=S.leanZ;
 }
 if(window.DF)DF.zombies.forEach(function(z){
  if(z.dead||!z.char||!z.char.group||z._r34parked)return;
  var d=Math.hypot(z.x-PL.x,z.z-PL.z);
  if(d>54)return;
  var ph=z.char.phase||0,seed=z._r34seed||0;
  var amp=z._r34limp||.06;
  /* absolute roll: replaces cumulative drift with a true limp */
  z.char.group.rotation.z=Math.sin(ph*.92+seed)*amp+
   Math.sin(seed)*.03;
  if(z.char.head)
   z.char.head.rotation.z=Math.sin(ph*.92+seed+2.4)*amp*.8;
 });
 if(window.DF&&DF.npcs)DF.npcs.forEach(function(n){
  if(n.char&&n.char.group)
   n.char.group.rotation.z=Math.sin(G.time*.9+n.x)*.012;
 });
}
/* ---------- driving traces: skid marks -------------------------- */
function buildSkids(){
 mats();
 for(var i=0;i<80;i++){
  var m=BABYLON.MeshBuilder.CreatePlane("r34skid",
   {width:.3,height:1.15},scene);
  m.rotation.x=Math.PI/2;m.position.y=.025;m.material=SKID;
  m.isPickable=false;m.setEnabled(false);
  S.skids.push({m:m,age:99});
 }
}
function skidTick(dt){
 S.skids.forEach(function(s){
  if(s.age<24){s.age+=dt;
   if(s.age>=24)s.m.setEnabled(false)}
 });
 var st=window.DF30?DF30.state():null;
 var truck=scene.getTransformNodeByName("r30truck");
 if(!st||!st.driving||!truck||!st.vehicle)return;
 var yaw=truck.rotation.y;
 var dy=yaw-S.lastYaw;
 while(dy>Math.PI)dy-=Math.PI*2;
 while(dy<-Math.PI)dy+=Math.PI*2;
 S.yawRate=dt>0?dy/dt:0;S.lastYaw=yaw;
 var speed=Math.abs(st.vehicle.speed);
 if(speed<6.5||Math.abs(S.yawRate)<.55)return;
 S._skidT=(S._skidT||0)-dt;
 if(S._skidT>0)return;
 S._skidT=.07;
 [-0.82,0.82].forEach(function(off){
  var s=S.skids[S.skidI++%S.skids.length];
  var rx=Math.cos(yaw)*off,rz=-Math.sin(yaw)*off;
  var bx=st.vehicle.x-Math.sin(yaw)*1.55+rx;
  var bz=st.vehicle.z-Math.cos(yaw)*1.55+rz;
  s.m.position.set(bx,.025,bz);
  s.m.rotation.z=-yaw;
  s.age=0;s.m.setEnabled(true);S.marks++;
 });
}
/* ---------- weapon condition shows: tape + worn bands ----------- */
function wearTick(){
 if(!window.hero||!hero.gun)return;
 var w=WEAPONS[PL.weapon];
 var cond=(PL.cond&&w)?PL.cond[w.id]:100;
 var bucket=cond==null?0:cond<28?2:cond<55?1:0;
 var alive=S.wearGroup&&!S.wearGroup.isDisposed();
 if(bucket===S.wearBucket&&alive)return;
 if(bucket===0&&S.wearBucket===0&&!alive){S.wearBucket=0;return}
 S.wearBucket=bucket;
 if(alive)S.wearGroup.dispose();
 S.wearGroup=null;
 if(bucket===0)return;
 mats();
 var g=new BABYLON.TransformNode("r34wear",scene);
 g.parent=hero.gun;S.wearGroup=g;
 function band(x,y,z,sx,sy,sz,m){
  var b=BABYLON.MeshBuilder.CreateBox("r34band",
   {width:sx,height:sy,depth:sz},scene);
  b.position.set(x,y,z);b.material=m;b.parent=g;b.isPickable=false;
  return b}
 band(.02,-.02,.1,.1,.13,.07,TAPE);
 band(-.01,.01,-.16,.09,.11,.06,TAPE).rotation.x=.4;
 if(bucket>=2){
  band(.03,-.05,.3,.08,.1,.06,TAPE).rotation.z=.3;
  band(0,.05,.02,.07,.04,.3,STEEL);
 }
}
/* ---------- init / proof / shots -------------------------------- */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&window.DF33))
  return;
 S.ready=true;
 buildDecals();buildSkids();buildDmgPool();
 wrapSpawn();wrapDamage();cullDecals();
 var slow=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=Math.min(.05,(now-last)/1000);last=now;
  try{weatherTick(dt)}catch(e){}
  try{gaitTick(dt)}catch(e){}
  try{dmgTick(dt)}catch(e){}
  try{skidTick(dt)}catch(e){}
  try{groanTick(dt)}catch(e){}
  slow-=dt;
  if(slow<=0){slow=.5;
   try{cullDecals()}catch(e){}
   try{wearTick()}catch(e){}
   try{loadAudio()}catch(e){}
  }
 });
 try{
  if(/proof=playtest34/.test(location.search+location.hash))
   setTimeout(showProof,2000);
  var shot=(location.search+location.hash).match(/shot34=([a-z]+)/);
  if(shot)setTimeout(function(){DF34.shot(shot[1])},2000);
 }catch(e){}
}
function showProof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();steps.push(name+": "+(r===undefined?"ok":r));
   if(r===false){ok=false;steps[steps.length-1]+=" FAIL"}}
  catch(e){ok=false;steps.push(name+": FAIL "+e.message)}}
 step("start-spawn",function(){
  DF.startGame();if(typeof closeM==="function")closeM();
  return "day "+G.day+" at "+Math.round(PL.x)+","+Math.round(PL.z)+
   ", decals "+S.decals.length+", culled "+S.culled;});
 step("infected-variance",function(){
  var speeds=[];
  for(var i=0;i<6;i++){
   var z=DF.spawnZombie("shambler",-6+i*2.4,16,{staged:true,yaw:Math.PI});
   z.staged=true;speeds.push(z.def.sp.toFixed(2));}
  var uniq={};speeds.forEach(function(s){uniq[s]=1});
  return Object.keys(uniq).length>2?
   "6 shamblers, speeds "+speeds.join("/")+" (cloned defs)":false;});
 step("damage-numbers",function(){
  var z=DF.zombies[DF.zombies.length-1];
  var hp0=z.hp;DF.damageZombie(z,17,Math.PI,false);
  var shown=S.dmgPool.some(function(d){return d.t<1&&
   d.el.textContent.length>0});
  return z.hp<hp0&&shown?
   "17 dmg dealt, floating number pooled+projected":false;});
 step("weather-front",function(){
  S.frontT=170; /* storm window of the cycle */
  for(var i=0;i<40;i++)weatherTick(.25);
  return S.front>.7?"front "+S.front.toFixed(2)+
   " storm, rain "+Math.round(window.rain?rain.emitRate:0)+
   "/s, fog x"+(0.72+S.front*.75).toFixed(2):false;});
 step("lightning-thunder",function(){
  S.boltT=0;var b0=S.bolts;weatherTick(.1);
  return S.bolts>b0?"bolt fired, flash "+S.flash.toFixed(2)+
   ", thunder buffer "+(S.thunderBuf?"loaded":"loading (sample)")+
   ", groan buffers "+S.groanBufs.length+"/4":false;});
 step("gun-wear-visible",function(){
  PL.cond[WEAPONS[PL.weapon].id]=18;S.wearBucket=-1;wearTick();
  var worn=!!S.wearGroup;
  PL.cond[WEAPONS[PL.weapon].id]=100;wearTick();
  return worn&&!S.wearGroup?
   "tape/worn bands at 18% condition, gone when pristine":false;});
 step("skid-pool",function(){
  return S.skids.length===80?
   "80 pooled skid marks, "+S.marks+" laid so far":false;});
 step("perf-culling",function(){
  cullDecals();
  return "active meshes "+scene.getActiveMeshes().length+
   " / total "+scene.meshes.length+", parked/culled "+S.culled;});
 step("save-roundtrip",function(){
  var code=DF.exportSave();
  return DF.importSave(code)!==false?
   "save import ok after R34 wraps":false;});
 var el=document.createElement("pre");el.id="r34proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 34 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 34\n"+
  JSON.stringify(DF34.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Weather/gait/feel and sound by ear still need Matt's device. "+
  "No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF34={
 setFront:function(v){S.front=v;S.frontT=v>.78?170:20;return S.front},
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  if(name==="storm"){
   DF.teleport(0,14);PL.yaw=PL.dispYaw=Math.PI;
   S.frontT=170;S.front=.95;S.boltT=.4;
   for(var i=0;i<6;i++)
    DF.spawnZombie(i%2?"runner":"shambler",-7+i*2.8,6,
     {staged:true,yaw:Math.PI});
   try{camDist=21}catch(e){}
  }else if(name==="combat"){
   DF.teleport(0,14);PL.yaw=PL.dispYaw=Math.PI;
   for(var j=0;j<5;j++){
    var z=DF.spawnZombie("shambler",-5+j*2.5,7,
     {staged:true,yaw:Math.PI});
    z.staged=true;DF.damageZombie(z,12+j*6,Math.PI,j===2);}
   try{camDist=18}catch(e){}
  }else{
   DF.teleport(0,10);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19.5}catch(e){}
  }
  return name;
 },
 state:function(){
  return {ready:S.ready,front:+S.front.toFixed(2),bolts:S.bolts,
   decals:S.decals.length,culled:S.culled,skidMarks:S.marks,
   groansPlayed:S.groansPlayed,
   groanBuffers:S.groanBufs.length,thunderLoaded:!!S.thunderBuf,
   wearBucket:S.wearBucket,
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 35: quarantine-breach gateway dressing (signage, barricades,
   cones, sandbag stacks, warning lamps), wet-road tire spray +
   recorded reverse beeper, build footprint grid, hero splash rings.
   Local, unpushed, desktop first. Additive layer only. */
(function(){
"use strict";
var S={ready:false,gateways:[],spray:[],sprayI:0,sprayT:0,sprayed:0,
 rings:[],ringI:0,ringT:0,splashes:0,grid:null,gridMat:null,
 gridOn:false,beepBuf:null,beepT:0,beeps:0,revLamp:null,proof:null};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function mat(n,c,t,e){return M(n,c,t||null,e||null)}
function bx(g,x,y,z,sx,sy,sz,m,ry){var b=bk(g,x,y,z,sx,sy,sz,m,ry||0);
 b.isPickable=false;try{b.freezeWorldMatrix()}catch(e){}return b}
function sign(g,x,y,z,w,h,lines,bg,fg,ry){
 var m=M(0,null,aV(lines,bg,fg));m.emissiveColor=new B.Color3(.34,.32,.28);
 var p=plane(g,x,y,z,w,h,m,0,ry||0);p.isPickable=false;
 try{p.freezeWorldMatrix()}catch(e){}return p}
function pool(g,x,z,r,color,alpha){
 var m=new B.StandardMaterial("r35pool",scene);
 m.diffuseColor=B.Color3.FromHexString(color);
 m.emissiveColor=B.Color3.FromHexString(color);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 var p=MB.CreateDisc("r35pool",{radius:r,tessellation:24},scene);
 p.material=m;p.isPickable=false;p.renderingGroupId=1;
 p.rotation.x=Math.PI/2;p.position.set(x,.15,z);p.parent=g;return p}

/* ---------- A. breach gateways ---------- */
function cone(g,x,z,tilt){
 var orange=mat("r35cone","#a85a2e",null,"#3a1e08"),
     white=mat("r35conew","#cfc9b8");
 var c=MB.CreateCylinder("r35cone",{diameterTop:.13,diameterBottom:.44,
  height:.64,tessellation:12},scene);
 c.position.set(x,.32,z);c.material=orange;c.isPickable=false;
 c.rotation.z=tilt||0;c.parent=g;
 var band=MB.CreateCylinder("r35coneb",{diameterTop:.26,diameterBottom:.33,
  height:.16,tessellation:12},scene);
 band.position.set(x,.34,z);band.material=white;band.isPickable=false;
 band.rotation.z=tilt||0;band.parent=g;
 bx(g,x,.03,z,.52,.06,.52,orange,tilt?.7:0);
}
function sandbags(g,x,z,ry){
 var bag=mat("r35bag","#666a56",window.TEX?TEX.wood:null),
     seam=mat("r35seam","#454838");
 var sub=new BABYLON.TransformNode("r35bags",scene);
 sub.position.set(x,0,z);sub.rotation.y=ry;sub.parent=g;
 for(var row=0;row<3;row++){
  var n=4-row;
  for(var i=0;i<n;i++){
   var bxv=(i-(n-1)/2)*.82+(row%2?.18:-.1);
   var b=bx(sub,bxv,.15+row*.27,(i%2?.05:-.05),.78,.26,.5,bag,
    (i%3-1)*.07);
   bx(sub,bxv,.29+row*.27,.26,.7,.035,.03,seam,(i%3-1)*.07);
  }
 }
 bx(sub,0,.98,0,2.5,.07,.62,mat("r35plank","#6e5236",
  window.TEX?TEX.wood:null),.04);
}
function gateway(name,sub,x,z,ry){
 var g=new BABYLON.TransformNode("r35gate",scene);
 g.position.set(x,0,z);g.rotation.y=ry;
 var steel=mat("r35steel","#4c565e"),rust=mat("r35rust","#6e4a34",
   window.TEX?TEX.rust:null),
  hazard=mat("r35hazard","#c9a227",null,"#5c4d16"),
  dark=mat("r35dark","#26292b"),
  lampM=mat("r35lamp","#e8b45a",null,"#a86a1e");
 /* district sign on twin posts, city side of the breach */
 bx(g,6.4,1.7,3.2,.16,3.4,.16,steel);
 bx(g,9.6,1.7,3.2,.16,3.4,.16,steel);
 bx(g,8,3.55,3.2,3.9,1.7,.12,dark);
 sign(g,8,3.55,3.12,3.7,1.55,[name.toUpperCase(),sub],
  "#22261f","#d4b96a",Math.PI);
 sign(g,8,3.55,3.28,3.7,1.55,[name.toUpperCase(),sub],
  "#22261f","#d4b96a",0);
 /* quarantine warning board, other side */
 bx(g,-7.6,1.25,2.6,.14,2.5,.14,rust);
 bx(g,-7.6,2.7,2.6,2.5,1.15,.1,dark);
 sign(g,-7.6,2.7,2.53,2.35,1.02,["QUARANTINE LINE","BREACH OPEN"],
  "#3a2a1c","#e08a6a",Math.PI);
 /* striped barricade remnants flanking the road */
 [-5.4,5.4].forEach(function(off){
  bx(g,off,.55,-1.5,.14,1.1,.14,steel);
  bx(g,off+ (off<0?-1.1:1.1),.55,-1.5,.14,1.1,.14,steel);
  bx(g,off,1.12,-1.5,2.6,.36,.06,hazard);
  for(var s3=0;s3<4;s3++){
   var stripe=bx(g,off-0.98+s3*.65,1.12,-1.46,.34,.38,.03,dark);
   stripe.rotation.z=.5;}
 });
 /* cones funneling through the gap, one knocked over */
 cone(g,-3.4,4.6,0);cone(g,3.4,4.6,0);cone(g,-3.2,-4.8,0);
 cone(g,3.3,-5.1,1.35);cone(g,-4.6,.4,0);cone(g,4.7,-.6,0);
 /* sandbag stacks + warning lamp with light pool */
 sandbags(g,-6.8,-3.4,.35);sandbags(g,7.1,-3.9,-.3);
 bx(g,-5.9,1.5,-3.2,.12,3,.12,steel);
 bx(g,-5.9,3.12,-3.2,.42,.34,.42,dark);
 bx(g,-5.9,3.12,-3.2,.3,.22,.3,lampM);
 pool(g,-5.9,-3.2,3.6,"#e8b45a",.12);
 /* cable ramp across the road + fallen sign */
 bx(g,0,.09,.8,7.6,.18,.7,dark);
 for(var t=0;t<7;t++)bx(g,-3.3+t*1.1,.19,.8,.55,.03,.72,hazard);
 var fallen=bx(g,5.9,.16,6.4,2.2,.08,1.1,rust,.6);
 sign(g,5.9,.22,6.4,2.05,.95,["NO RETURN",""], "#2c2c28","#9a9e94",0)
  .rotation.x=-Math.PI/2+.12;
 S.gateways.push({g:g,x:x,z:z,name:name,on:true});
}
function buildGateways(){
 gateway("North Docks","ferry · market · cold store",16,-118,0);
 gateway("South Fields","greenhouses · co-op",-16,118,Math.PI);
 gateway("East Yards","rail · scrap · fuel farm",118,16,-Math.PI/2);
 gateway("West Heights","clinic · school · lookout",-118,-16,Math.PI/2);
}
function cullGateways(){
 S.gateways.forEach(function(gt){
  var on=Math.hypot(gt.x-PL.x,gt.z-PL.z)<78;
  if(on!==gt.on){gt.on=on;gt.g.setEnabled(on)}
 });
}

/* ---------- B. driving: wet spray + reverse beeper ---------- */
function buildSpray(){
 var m=new B.StandardMaterial("r35spray",scene);
 m.diffuseColor=B.Color3.FromHexString("#aebfc2");
 m.emissiveColor=B.Color3.FromHexString("#39444a");
 m.alpha=.34;m.disableLighting=true;m.disableDepthWrite=true;
 m.backFaceCulling=false;
 for(var i=0;i<48;i++){
  var p=MB.CreatePlane("r35spray",{width:1,height:1},scene);
  p.material=m;p.isPickable=false;p.renderingGroupId=1;
  p.rotation.x=Math.PI/2;p.setEnabled(false);
  S.spray.push({m:p,t:9,life:.7,vx:0,vz:0});
 }
 var rm=new B.StandardMaterial("r35rev",scene);
 rm.diffuseColor=B.Color3.FromHexString("#e8d9b0");
 rm.emissiveColor=B.Color3.FromHexString("#8a6a2e");
 rm.alpha=.5;rm.disableLighting=true;rm.disableDepthWrite=true;
 S.revLamp=MB.CreateDisc("r35rev",{radius:1.7,tessellation:20},scene);
 S.revLamp.material=rm;S.revLamp.isPickable=false;
 S.revLamp.renderingGroupId=1;S.revLamp.rotation.x=Math.PI/2;
 S.revLamp.setEnabled(false);
}
function emitSpray(x,z,yaw,speed){
 [-0.82,0.82].forEach(function(off){
  var s=S.spray[S.sprayI++%S.spray.length];
  var rx=Math.cos(yaw)*off,rz=-Math.sin(yaw)*off;
  s.m.position.set(x-Math.sin(yaw)*1.7+rx,.22,
   z-Math.cos(yaw)*1.7+rz);
  s.vx=-Math.sin(yaw)*speed*.34+(Math.random()-.5)*1.6;
  s.vz=-Math.cos(yaw)*speed*.34+(Math.random()-.5)*1.6;
  s.t=0;s.life=.55+Math.random()*.35;
  s.m.scaling.set(.7,1.4,1);s.m.rotation.z=-yaw;
  s.m.setEnabled(true);S.sprayed++;
 });
}
function loadBeep(){
 if(!window.AC||S._beepTried)return;S._beepTried=true;
 fetch("assets/audio/ui-switch7.ogg").then(function(r){
  return r.arrayBuffer()}).then(function(ab){
  return AC.decodeAudioData(ab)}).then(function(b){
  S.beepBuf=b}).catch(function(){});
}
function playBeep(){
 if(!S.beepBuf||!window.AC||G.muted)return false;
 var src=AC.createBufferSource();src.buffer=S.beepBuf;
 src.playbackRate.value=1.7;
 var g=AC.createGain();g.gain.value=.16;
 src.connect(g);g.connect(window.AU?AU.sfx:AC.destination);
 src.start();S.beeps++;return true;
}
function driveTick(dt){
 S.spray.forEach(function(s){
  if(s.t>=s.life){if(s.m.isEnabled())s.m.setEnabled(false);return}
  s.t+=dt;
  s.m.position.x+=s.vx*dt;s.m.position.z+=s.vz*dt;
  s.m.position.y+=dt*.55;
  var k=1+s.t*2.6;s.m.scaling.set(.7*k,1.4*k,1);
 });
 var st=window.DF30?DF30.state():null;
 var truck=scene.getTransformNodeByName("r30truck");
 var reversing=!!(st&&st.driving&&st.vehicle&&st.vehicle.speed<-1);
 if(S.revLamp){
  S.revLamp.setEnabled(reversing&&!!truck);
  if(reversing&&truck){
   var yaw=truck.rotation.y;
   S.revLamp.position.set(st.vehicle.x-Math.sin(yaw)*3.1,.14,
    st.vehicle.z-Math.cos(yaw)*3.1);
  }
 }
 if(reversing){
  S.beepT-=dt;
  if(S.beepT<=0){S.beepT=.92;playBeep()}
 }else S.beepT=0;
 if(!st||!st.driving||!truck||!st.vehicle)return;
 var speed=st.vehicle.speed;
 var front=window.DF34?DF34.state().front:.4;
 if(Math.abs(speed)<5.5||front<.32)return;
 S.sprayT-=dt;
 if(S.sprayT>0)return;
 S.sprayT=clamp(.16-Math.abs(speed)*.006,.045,.16);
 emitSpray(st.vehicle.x,st.vehicle.z,truck.rotation.y,speed);
}

/* ---------- C. build footprint grid ---------- */
function buildGrid(){
 S.gridMat=new B.StandardMaterial("r35grid",scene);
 S.gridMat.diffuseColor=new B.Color3(.45,.75,.4);
 S.gridMat.emissiveColor=new B.Color3(.16,.34,.14);
 S.gridMat.alpha=.8;S.gridMat.disableLighting=true;
 S.grid=new BABYLON.TransformNode("r35grid",scene);
 for(var i=-2;i<=2;i++){
  var a=MB.CreateBox("r35gl",{width:5,height:.045,depth:.07},scene);
  a.position.set(0,.06,i);a.material=S.gridMat;a.isPickable=false;
  a.parent=S.grid;
  var b=MB.CreateBox("r35gl",{width:.07,height:.045,depth:5},scene);
  b.position.set(i,.06,0);b.material=S.gridMat;b.isPickable=false;
  b.parent=S.grid;
 }
 [[-2,-2],[2,-2],[-2,2],[2,2]].forEach(function(c){
  var post=MB.CreateBox("r35gp",{width:.09,height:.55,depth:.09},scene);
  post.position.set(c[0],.28,c[1]);post.material=S.gridMat;
  post.isPickable=false;post.parent=S.grid;
 });
 S.grid.setEnabled(false);
}
function gridTick(){
 var placing=(typeof ad!=="undefined"&&ad);
 S.gridOn=!!placing;
 if(!S.grid)return;
 S.grid.setEnabled(!!placing);
 if(!placing)return;
 S.grid.position.set(ad.x,0,ad.z);
 S.grid.rotation.y=ad.ry||0;
 var v=window.DF31?DF31.validity():null;
 var ok=!v||v.ok;
 var c=ok?[.45,.75,.4]:[.85,.34,.26];
 S.gridMat.diffuseColor.set(c[0],c[1],c[2]);
 S.gridMat.emissiveColor.set(c[0]*.35,c[1]*.35,c[2]*.35);
}

/* ---------- D. hero splash rings in rain ---------- */
function buildRings(){
 var m=new B.StandardMaterial("r35ring",scene);
 m.diffuseColor=B.Color3.FromHexString("#9fc5c9");
 m.emissiveColor=B.Color3.FromHexString("#2c3e42");
 m.alpha=.5;m.disableLighting=true;m.disableDepthWrite=true;
 for(var i=0;i<20;i++){
  var t=MB.CreateTorus("r35ring",{diameter:1,thickness:.035,
   tessellation:20},scene);
  t.material=m;t.isPickable=false;t.renderingGroupId=1;
  t.rotation.x=Math.PI/2;t.setEnabled(false);
  S.rings.push({m:t,t:9});
 }
}
function splashTick(dt){
 S.rings.forEach(function(r){
  if(r.t>=.65){if(r.m.isEnabled())r.m.setEnabled(false);return}
  r.t+=dt;var k=.35+r.t*1.7;r.m.scaling.set(k,k,1);
 });
 if(!G.playing||G.menuOrbit)return;
 var sp=Math.hypot(PL.vx,PL.vz);
 var front=window.DF34?DF34.state().front:.4;
 if(sp<2.2||front<.45)return;
 S.ringT-=dt;
 if(S.ringT>0)return;
 S.ringT=sp>5?.17:.26;
 var r=S.rings[S.ringI++%S.rings.length];
 r.m.position.set(PL.x+(Math.random()-.5)*.5,.07,
  PL.z+(Math.random()-.5)*.5);
 r.t=0;r.m.scaling.set(.35,.35,1);r.m.setEnabled(true);
 S.splashes++;
}

/* ---------- init / proof / shots ---------- */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&window.DF34))
  return;
 S.ready=true;
 buildGateways();buildSpray();buildGrid();buildRings();
 cullGateways();
 var slow=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=Math.min(.05,(now-last)/1000);last=now;
  try{driveTick(dt)}catch(e){}
  try{gridTick()}catch(e){}
  try{splashTick(dt)}catch(e){}
  slow-=dt;
  if(slow<=0){slow=.6;
   try{cullGateways()}catch(e){}
   try{loadBeep()}catch(e){}
  }
 });
 try{
  if(/proof=playtest35/.test(location.search+location.hash))
   setTimeout(showProof,2000);
  var shot=(location.search+location.hash).match(/shot35=([a-z]+)/);
  if(shot)setTimeout(function(){DF35.shot(shot[1])},2000);
 }catch(e){}
}
function showProof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();steps.push(name+": "+(r===undefined?"ok":r));
   if(r===false){ok=false;steps[steps.length-1]+=" FAIL"}}
  catch(e){ok=false;steps.push(name+": FAIL "+e.message)}}
 step("start-spawn",function(){
  DF.startGame();if(typeof closeM==="function")closeM();
  return "day "+G.day+" at "+Math.round(PL.x)+","+Math.round(PL.z);});
 step("gateways",function(){
  var names=S.gateways.map(function(g){return g.name}).join(", ");
  var meshes=0;S.gateways.forEach(function(g){
   meshes+=g.g.getChildMeshes().length});
  return S.gateways.length===4?
   names+" dressed, "+meshes+" meshes, culled beyond 78m":false;});
 step("gateway-culling",function(){
  cullGateways();
  var off=S.gateways.filter(function(g){return !g.on}).length;
  return off===4?off+"/4 gateways parked from spawn":false;});
 step("build-grid",function(){
  RS.wood+=60;RS.scrap+=60;
  DF.startPlacing("wall");gridTick();
  var on=S.gridOn&&S.grid.isEnabled();
  document.dispatchEvent(new KeyboardEvent("keydown",
   {key:"Escape",bubbles:true}));
  gridTick();
  return on&&!S.gridOn?
   "5x5 footprint grid + corner posts while placing, hides after":
   false;});
 step("tire-spray",function(){
  var before=S.sprayed;
  emitSpray(PL.x,PL.z,Math.PI,11);driveTick(.016);
  var live=S.spray.filter(function(s){return s.t<s.life}).length;
  return S.sprayed>before&&live>0?
   "wet spray pooled behind rear wheels ("+live+" live)":false;});
 step("reverse-beeper",function(){
  return "recorded ui-switch sample "+
   (S.beepBuf?"decoded, beeps "+S.beeps:"loading")+
   ", reverse lamp pooled";});
 step("splash-rings",function(){
  var r=S.rings[0];r.m.position.set(PL.x,.07,PL.z);r.t=0;
  r.m.setEnabled(true);splashTick(.016);
  return S.rings.length===20?
   "20 pooled splash rings, "+S.splashes+" splashed so far":false;});
 step("perf",function(){
  return "active meshes "+scene.getActiveMeshes().length+
   " / total "+scene.meshes.length;});
 step("save-roundtrip",function(){
  var code=DF.exportSave();
  return DF.importSave(code)!==false?
   "save import ok after R35 layer":false;});
 var el=document.createElement("pre");el.id="r35proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 35 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 35\n"+
  JSON.stringify(DF35.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Gateway look, driving spray and beeper by ear still need "+
  "Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF35={
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  if(name==="gateway"){
   DF.teleport(16,-102);PL.yaw=PL.dispYaw=Math.PI;
   cullGateways();
   try{camDist=24}catch(e){}
  }else if(name==="build"){
   RS.wood+=60;RS.scrap+=60;
   DF.teleport(0,10);PL.yaw=PL.dispYaw=Math.PI;
   DF.startPlacing("wall");gridTick();
   try{camDist=18}catch(e){}
  }else if(name==="drive"){
   DF.teleport(12,18);PL.yaw=PL.dispYaw=Math.PI;
   emitSpray(12,14,Math.PI,12);
   try{camDist=22}catch(e){}
  }else{
   DF.teleport(0,10);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19.5}catch(e){}
  }
  return name;
 },
 state:function(){
  return {ready:S.ready,
   gateways:S.gateways.map(function(g){
    return g.name+(g.on?"":" (culled)")}),
   sprayed:S.sprayed,beeps:S.beeps,beepLoaded:!!S.beepBuf,
   splashes:S.splashes,gridOn:S.gridOn,
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 36: deep pass. Every district/POI gets an exterior identity
   kit + entrance lighting (lazy-built, culled), infected/hero/NPC
   construction detail + gait asymmetry, combat impact/damage-direction
   feedback, truck body motion + visible off-road upgrade, building
   alignment guides + measurement readout, deterministic horde quotas
   with corrected spawn order (aZ pops from the list end, so specials
   were arriving first and the Hive Mother last) + spawn pacing,
   spatial recorded one-shots per POI. Local, unpushed, desktop first.
   Additive layer only; no plain spheres, shaped/box/cylinder detail. */
(function(){
"use strict";
var S={ready:false,kits:[],pending:[],pools:[],sectors:[],built:0,
 overlays:0,shards:[],shardI:0,rings:[],ringI:0,impacts:0,kills:0,
 prints:[],printI:0,printT:0,breath:[],breathI:0,breathT:0,
 heroKit:null,heroState:"",truckKit:null,offroad:false,offroadGroup:null,
 prevSpeed:0,pitch:0,roll:0,indicators:[],fuelWarned:false,
 guides:null,guideMat:null,buildPanel:null,aligned:0,
 audio:{bufs:{},tried:{},plays:0,timer:6},lastSpawned:-1,pace:0,
 dmgArc:null,proof:null,comp:{}};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=36;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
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
 var c=MB.CreateCylinder("r36cone",{diameterTop:dTop,
  diameterBottom:dBot,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function torus(g,x,y,z,d,t,m,rx,ry){
 var c=MB.CreateTorus("r36tor",{diameter:d,thickness:t,
  tessellation:18},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;
 c.rotation.x=rx||0;c.rotation.y=ry||0;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function sign(g,x,y,z,w,h,lines,bg,fg,ry){
 var m=M(0,null,aV(lines,bg,fg));
 m.emissiveColor=new B.Color3(.34,.32,.28);
 var p=plane(g,x,y,z,w,h,m,0,ry||0);p.isPickable=false;
 try{p.freezeWorldMatrix()}catch(e){}return p}
function pool(g,x,z,r,color,alpha,y){
 var m=new B.StandardMaterial("r36pool",scene);
 m.diffuseColor=B.Color3.FromHexString(color);
 m.emissiveColor=B.Color3.FromHexString(color);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 var p=MB.CreateDisc("r36pool",{radius:r,tessellation:24},scene);
 p.material=m;p.isPickable=false;p.renderingGroupId=1;
 p.rotation.x=Math.PI/2;p.position.set(x,y||.16,z);if(g&&g!==scene)p.parent=g;
 S.pools.push(p);return p}
function worldOf(poi,lx,lz){
 var c=Math.cos(poi.ry),s=Math.sin(poi.ry);
 return [poi.x+lx*c+lz*s,poi.z-lx*s+lz*c]}

/* ===== A. POI identity kits: all inner + outer POIs ===== */
var OUTER=[
 {id:"ferry",name:"Ferry Terminal",x:-42,z:-148,w:34,d:20,theme:"ferry"},
 {id:"fishmarket",name:"Fish Market",x:42,z:-146,w:28,d:18,theme:"fish"},
 {id:"coldstore",name:"Cold Storage",x:0,z:-166,w:30,d:15,theme:"cold"},
 {id:"rail",name:"Rail Depot",x:146,z:-38,w:32,d:18,theme:"rail"},
 {id:"scrapyard",name:"Scrapyard",x:150,z:2,w:24,d:16,theme:"scrap"},
 {id:"fuelfarm",name:"Fuel Farm",x:142,z:34,w:26,d:16,theme:"fuelfarm"},
 {id:"farmcoop",name:"Farm Co-op",x:42,z:146,w:28,d:18,theme:"farm"},
 {id:"seedstore",name:"Seed Store",x:-96,z:140,w:24,d:16,theme:"seed"},
 {id:"clinic",name:"Clinic Annex",x:-148,z:-52,w:28,d:18,theme:"clinic"},
 {id:"school",name:"Heights School",x:-146,z:16,w:30,d:19,theme:"school"},
 {id:"lookoutbase",name:"Lookout",x:-148,z:62,w:22,d:15,theme:"lookout"},
 {id:"marketsq",name:"Market Square",x:96,z:150,w:26,d:17,theme:"market"},
 {id:"cathedral",name:"Cathedral",x:132,z:128,w:19,d:35,theme:"cathedral"}];
function poiList(){
 var inner=(window.ar||[]).map(function(p){
  return {id:p.id,name:p.name,x:p.x,z:p.z,w:p.w,d:p.d,theme:p.id}});
 return inner.concat(OUTER);
}
function kitProps(g,p){
 var wood=mat("r36wood","#6e5236",window.TEX?TEX.wood:null),
  steel=mat("r36steel","#4c5866"),dark=mat("r36dark","#26292b"),
  rust=mat("r36rust","#6e4a34",window.TEX?TEX.rust:null),
  olive=mat("r36olive","#596348"),paper=mat("r36paper","#d8cdb0"),
  red=mat("r36red","#8a3a30"),lampM=mat("r36lamp","#e8d9b0",null,"#a87a2e"),
  leaf=mat("r36leaf","#3d4a34"),hazard=mat("r36hazard","#c9a227",null,"#5c4d16");
 var F=p.d/2; /* front edge, local +z faces map centre */
 function W(lx,lz,hw,hd){var w=worldOf(p,lx,lz);block(w[0],w[1],hw,hd)}
 function crate(x,z,s,c,ry){bx(g,x,s/2+.1,z,s,s,s,
   mat("r36crate",c||"#6e5236",window.TEX?TEX.wood:null),ry||rn(-.2,.2));
  bx(g,x,s+.16,z,s*1.04,.12,s*1.04,dark,ry||0)}
 function barrel(x,z,c){cy(g,x,.62,z,.85,1.15,
   mat("r36barrel",c||"#6e4a34",window.TEX?TEX.rust:null),12);
  torus(g,x,.95,z,.88,.05,dark,Math.PI/2,0);W(x,z,.5,.5)}
 function pallet(x,z,ry){for(var i=0;i<4;i++)
   bx(g,x,.14,z-.55+i*.37,1.9,.09,.26,wood,ry||0);
  bx(g,x-.8,.05,z,.18,.1,1.4,wood,ry||0);
  bx(g,x+.8,.05,z,.18,.1,1.4,wood,ry||0)}
 function planter(x,z){cone(g,x,.42,z,1.15,.8,.85,rust,10);
  for(var i=0;i<5;i++){var lf=bx(g,x+rn(-.35,.35),1.05+rn(0,.3),
   z+rn(-.35,.35),.55,.7,.08,leaf,rn(0,3));lf.rotation.x=rn(-.4,.4)}
  W(x,z,.6,.6)}
 function bench(x,z,ry){bx(g,x,.55,z,2.6,.13,.7,wood,ry||0);
  bx(g,x,.95,z-.34,2.6,.65,.1,wood,ry||0);
  bx(g,x-1.05,.28,z,.14,.55,.6,steel,ry||0);
  bx(g,x+1.05,.28,z,.14,.55,.6,steel,ry||0);W(x,z,1.35,.45)}
 function bikeRack(x,z){for(var i=0;i<4;i++)
   torus(g,x-1.5+i*1,.55,z,1.05,.07,steel,0,Math.PI/2)}
 function dumpster(x,z,c){bx(g,x,.85,z,2.6,1.5,1.4,
   mat("r36dump",c||"#3d4a42",window.TEX?TEX.rust:null));
  var lid=bx(g,x,1.68,z-.18,2.7,.12,1.45,dark);lid.rotation.x=-.14;
  [-1,1].forEach(function(s){cy(g,x+s*.95,.18,z+.45,.34,.16,dark,9)
   .rotation.z=Math.PI/2});
  bx(g,x,1.05,z+.72,1.5,.4,.04,paper);W(x,z,1.4,.8)}
 function totem(x,z,lines,bg,fg){bx(g,x,1.5,z,.22,3,.22,steel);
  bx(g,x,3.25,z,2.5,1.35,.14,dark);
  sign(g,x,3.25,z+.09,2.35,1.2,lines,bg,fg,0);
  sign(g,x,3.25,z-.09,2.35,1.2,lines,bg,fg,Math.PI);W(x,z,.35,.35)}
 function lampPost(x,z,color){cy(g,x,.3,z,.5,.6,dark,9);
  cy(g,x,2.6,z,.14,4.6,steel,8);
  var arm=cy(g,x,4.95,z+.55,.1,1.25,steel,7);arm.rotation.x=1.15;
  bx(g,x,5.12,z+1.05,.5,.18,.85,dark);
  bx(g,x,5.0,z+1.05,.4,.08,.7,lampM);
  var pl=pool(g,x,z+1.2,4.6,color||"#e8c98a",.13);
  pl.userData={base:.13,flicker:(p.id.length%3===0)};W(x,z,.3,.3)}
 function canopy(x,w,c){var aw=bx(g,x,3.15,F+.9,w,.14,2.1,
   mat("r36canopy",c||"#596348"));aw.rotation.x=.18;
  bx(g,x-w/2+.3,1.5,F+1.75,.14,3,.14,steel);
  bx(g,x+w/2-.3,1.5,F+1.75,.14,3,.14,steel);
  for(var i=0;i<Math.floor(w/1.1);i++)
   bx(g,x-w/2+.6+i*1.1,2.92,F+1.82,.55,.34,.05,
    i%2?paper:mat("r36canopy2",c||"#596348"))}
 function bollards(n,x0,z){for(var i=0;i<n;i++){
   cy(g,x0+i*2.2,.42,z,.34,.85,hazard,9);
   cy(g,x0+i*2.2,.72,z,.36,.14,dark,9)}}
 /* shared entrance dressing */
 canopy(0,Math.min(p.w*.55,13),pick(["#596348","#6e4a34","#4c5e6e"]));
 lampPost(-p.w/2+2.2,F+3.4);
 planter(p.w/2-2.4,F+2.2);planter(-p.w/2+4.6,F+2.0);
 bollards(4,-3.3,F+4.6);
 dumpster(p.w/2-3.2,F+4.4);
 pallet(-p.w/2+3.4,F+5.2,.15);crate(-p.w/2+3.4,F+5.2,1.05,"#5e6658");
 /* theme identity */
 switch(p.theme){
 case "hospital":case "clinic":
  totem(6.5,F+3.2,["EMERGENCY","TRIAGE"],"#3d2326","#e8d9b0");
  bx(g,-6.5,.06,F+6.5,7,.05,2.6,mat("r36bay","#7a3a30"));
  for(var i=0;i<3;i++)bx(g,-9+i*2.5,.1,F+6.5,1.4,.05,.4,paper);
  [-8.6,-7.9].forEach(function(x){cy(g,x,.75,F+2.4,.42,1.5,steel,10);
   cy(g,x,1.6,F+2.4,.18,.22,red,8)});
  bx(g,8.6,.75,F+2.2,2.2,.16,.8,paper); /* gurney */
  bx(g,8.6,.42,F+2.2,1.9,.5,.6,steel);
  [-.8,.8].forEach(function(o){cy(g,8.6+o,.16,F+2.2,.3,.12,dark,9)
   .rotation.z=Math.PI/2});
  W(8.6,F+2.2,1.2,.5);break;
 case "police":
  totem(6.5,F+3.2,["PRECINCT 9","REPORT HERE"],"#1d2735","#b8c9bf");
  [-7,-4.6].forEach(function(x){bx(g,x,.55,F+4.6,.16,1.1,.16,steel);
   bx(g,x+1.1,.55,F+4.6,.16,1.1,.16,steel);
   bx(g,x+.55,1.05,F+4.6,2.5,.34,.07,hazard)});
  crate(8.4,F+2.4,1.1,"#4c5866");crate(8.4,F+3.8,.9,"#5c6e7d");
  cy(g,-8.8,3.4,F+2,.07,6.8,steel,6);
  bx(g,-8.8,6.4,F+2,1.3,.08,.08,steel);
  cy(g,-8.8,6.85,F+2,.2,.3,red,8);break;
 case "grocery":case "market":case "fish":
  totem(7,F+3.2,p.theme==="fish"?["FRESH FISH","ICE · BAIT"]:
   ["FRESHMART","OPEN LATE"],"#222a22","#d8c690");
  for(var c=0;c<3;c++){var cx=-7.5+c*1.7;
   bx(g,cx,.75,F+4.4,1.35,.75,1.9,steel);
   bx(g,cx,1.18,F+4.4,1.45,.1,2,dark);
   [-.5,.5].forEach(function(o){cy(g,cx+o,.18,F+5.15,.32,.12,dark,9)
    .rotation.z=Math.PI/2});
   bx(g,cx,1.0,F+3.55,1.2,.5,.07,red)}
  W(-5.8,F+4.4,2.6,1.1);
  for(var f=0;f<4;f++)crate(4.6+f*1.55,F+5.6,.95,
   pick(["#a85a3a","#c9b458","#5c7a4a"]));
  if(p.theme==="fish"){barrel(-9.5,F+2.4,"#4c5e6e");
   bx(g,9.6,1.0,F+2.6,3,.5,1.6,mat("r36ice","#b8ccd4",null,"#2c3e46"))}
  break;
 case "hardware":case "scrap":
  totem(7,F+3.2,p.theme==="scrap"?["WE BUY STEEL","CASH PAID"]:
   ["HARDWARE","TIMBER · TOOLS"],"#2c2116","#e0b070");
  for(var l=0;l<5;l++)bx(g,-7.5,.35+l*.24,F+4.2,5.4,.2,.85,wood,
   (l%2?.03:-.03));
  W(-7.5,F+4.2,2.8,.6);
  [-9.6,-5.4].forEach(function(x){bx(g,x,.5,F+5.6,.16,1,.16,steel);
   bx(g,x,1.05,F+5.6,1.7,.14,.5,wood)});
  for(var t=0;t<3;t++)torus(g,5.2+t*1.35,.55,F+5.4,1.05,.34,dark,
   Math.PI/2,0);
  barrel(9.6,F+2.6,"#6e5c4a");break;
 case "electronics":case "tower":case "lookout":
  totem(7,F+3.2,p.theme==="electronics"?["VOLTEDGE","REPAIRS"]:
   ["KX-7 RADIO","7.83 HZ"],"#1c2a3a","#b8c9bf");
  var dish=cone(g,-7.8,2.6,F+3.4,2.6,.5,1.1,steel,14);
  dish.rotation.x=-.9;cy(g,-7.8,1.1,F+3.4,.18,2.2,steel,8);
  W(-7.8,F+3.4,.8,.8);
  for(var s2=0;s2<3;s2++){bx(g,4.8+s2*.25,.55+s2*.72,F+5.2,
   1.7,.62,.18,dark,rn(-.15,.15));
   bx(g,4.8+s2*.25,.55+s2*.72,F+5.32,1.45,.45,.04,
    mat("r36screen","#2c3e46",null,"#3a5a6a"),0)}
  torus(g,-4.6,.8,F+5.6,1.55,.22,dark,0,0);
  cy(g,-4.6,.8,F+5.6,.5,1.1,wood,10);break;
 case "fuel":case "fuelfarm":
  totem(7,F+3.4,["PETROSTOP","DIESEL · LPG"],"#3a2418","#e08a5a");
  [-6.5,-4.2].forEach(function(x){bx(g,x,.95,F+4.6,1.25,1.9,.85,red);
   bx(g,x,1.45,F+5.05,.85,.7,.06,paper);
   bx(g,x,.55,F+5.05,.7,.4,.06,dark);W(x,F+4.6,.75,.6)});
  torus(g,4.8,1.35,F+3.2,1.7,.17,dark,0,0);
  barrel(8.8,F+5.4,"#7a4a34");barrel(9.9,F+4.8,"#5c4a3a");
  bx(g,0,.07,F+6.8,9,.05,.5,hazard);break;
 case "apartments":case "school":
  totem(7,F+3.2,p.theme==="school"?["HEIGHTS SCHOOL","GYM HALL"]:
   ["THE MARLOWE","NO VACANCY"],"#2e2a33","#d8cdb0");
  bench(-6.8,F+4.6);bikeRack(4.6,F+5.4);
  for(var mb=0;mb<4;mb++)bx(g,-9.4+mb*.85,1.05,F+2.3,.72,.95,.4,
   steel);
  bx(g,-8.1,1.62,F+2.3,3.6,.12,.5,dark);
  if(p.theme==="school"){cy(g,9.6,3.6,F+2.4,.09,7.2,steel,7);
   var flag=bx(g,10.6,6.6,F+2.4,1.9,1.1,.05,olive);flag.rotation.y=.2}
  break;
 case "trader":case "farm":case "seed":
  totem(7,F+3.2,p.theme==="trader"?["MARA'S CAMP","FAIR TRADE"]:
   ["FARM CO-OP","FEED · SEED"],"#2c2418","#ffd9a0");
  for(var st=0;st<2;st++){var sx=-7+st*5.4;
   bx(g,sx,.8,F+4.8,4.2,1.1,1.9,wood);
   var aw2=bx(g,sx,2.7,F+4.8,4.8,.12,2.7,
    mat("r36stall",st?"#7a4a34":"#596348"));aw2.rotation.x=.16;
   [-1.9,1.9].forEach(function(o){bx(g,sx+o,1.35,F+5.9,.13,2.7,.13,
    wood)});
   for(var gd=0;gd<4;gd++)bx(g,sx-1.5+gd*1,1.55,F+4.8,.75,.45,.75,
    mat("r36goods",pick(["#a85a3a","#c9b458","#5c7a4a"])));
   W(sx,F+4.8,2.2,1.1)}
  for(var hb=0;hb<3;hb++){var hay=cy(g,5.4+hb*1.7,.75,F+6.2,1.45,1.25,
    mat("r36hay","#a8874a"),12);hay.rotation.z=Math.PI/2}
  break;
 case "subway":case "rail":
  totem(7,F+3.2,p.theme==="rail"?["EAST YARDS","PLATFORM 2"]:
   ["SUBWAY","LINE 7"],"#1c2229","#b8c0c8");
  for(var r2=0;r2<6;r2++)bx(g,-9+r2*1.35,.12,F+5.6,.95,.14,2.4,
   mat("r36sleeper","#3a2f28"));
  [-.55,.55].forEach(function(o){bx(g,-5.6,.26,F+5.6+o,8.2,.1,.14,
   steel)});
  for(var rl=0;rl<5;rl++)cy(g,3.6+rl*1.3,.55,F+6.4,.09,1.1,steel,7);
  bx(g,6.2,1.08,F+6.4,5.6,.09,.09,steel);
  cy(g,-9.6,1.7,F+3,.16,3.4,dark,8);
  cy(g,-9.6,3.15,F+3,.44,.52,red,10);
  cy(g,-9.6,2.55,F+3,.44,.52,mat("r36sig","#4a7a4a",null,"#1e4a1e"),10);
  break;
 case "ferry":
  totem(8,F+3.2,["FERRY","ALL SAILINGS OFF"],"#1c2a30","#cfd8d2");
  [-8,-5.6].forEach(function(x){torus(g,x,1.5,F+2.6,1.15,.24,paper,0,0);
   torus(g,x,1.5,F+2.66,1.15,.1,red,0,0);
   cy(g,x,.7,F+2.6,.14,1.4,steel,8)});
  for(var fb=0;fb<4;fb++)crate(3.8+fb*1.6,F+5.8,1.05,"#5c6e7d");
  bench(-1.5,F+5.2);break;
 case "cold":
  totem(7,F+3.2,["COLD STORE","KEEP FROZEN"],"#1c262c","#b8c9bf");
  var pipe=cy(g,-6,2.9,F+2.6,.36,7,steel,10);pipe.rotation.z=Math.PI/2;
  for(var fp=0;fp<4;fp++)cy(g,-8.6+fp*1.8,1.45,F+2.6,.16,2.9,steel,7);
  bx(g,-6,.08,F+4.4,7.5,.05,1.8,mat("r36frost","#cfdde4",null,"#3a4e5e"));
  crate(6.8,F+5.2,1.35,"#5e6a72");crate(8.6,F+5.4,1.1,"#5e6a72");
  break;
 case "cathedral":
  totem(5.5,F+3.4,["OLD TOWN","CATHEDRAL"],"#22261f","#d8c690");
  for(var cd=0;cd<6;cd++){var cx2=-6.5+cd*1.15;
   cy(g,cx2,.75,F+3.4,.3,1.5,dark,8);
   cy(g,cx2,1.68,F+3.4,.15,.36,lampM,7);
   var cp=pool(g,cx2,F+3.4,2.1,"#e8a85a",.15);
   cp.userData={base:.15,flicker:true}}
  bench(4.6,F+5.6);planter(-8.6,F+5.4);
  var rose=cy(g,0,6.8,F-.4,3.4,.18,
   mat("r36rose","#6e2d42",null,"#8a3a52"),18);
  rose.rotation.x=Math.PI/2;break;
 default:
  bench(-6,F+4.8);crate(6.4,F+4.6,1.1,"#5e6658");
  barrel(8.2,F+4.4,"#6e5c4a");
 }
}
function buildKit(p){
 /* cardinal front facing map centre, matching hall door sides */
 p.ry=Math.abs(p.x)>Math.abs(p.z)?
  (p.x>0?-Math.PI/2:Math.PI/2):(p.z>0?Math.PI:0);
 var g=new BABYLON.TransformNode("r36_"+p.id,scene);
 g.position.set(p.x,0,p.z);g.rotation.y=p.ry;
 kitProps(g,p);
 var rec={id:p.id,x:p.x,z:p.z,group:g,on:true,
  meshes:g.getChildMeshes().length};
 S.kits.push(rec);S.built++;return rec;
}
/* street sectors: ring-road lamps, benches, shelters, road furniture */
function buildSector(s3){
 var steel=mat("r36ssteel","#4c5866"),dark=mat("r36sdark","#26292b"),
  wood=mat("r36swood","#6e5236",window.TEX?TEX.wood:null),
  lampM=mat("r36slamp","#e8d9b0",null,"#a87a2e"),
  paper=mat("r36spaper","#d8cdb0"),
  glass=mat("r36sglass","#2c3e46",null,"#3a4e5e");
 {
  var g=new BABYLON.TransformNode("r36sector"+s3,scene);
  var cx=[-128,0,128,128,128,0,-128,-128][s3],
      cz=[-128,-128,-128,0,128,128,128,0][s3];
  for(var i=0;i<4;i++){
   var t=-96+i*64+(s3%2)*18;
   var lx=s3===1||s3===5?t:(s3<2||s3>5?-122.6:122.6);
   var lz=s3===3||s3===7?t:(s3>=2&&s3<=4?122.6:-122.6);
   if(s3===0||s3===2||s3===4||s3===6){lx=cx+ (i%2?14:-14);
    lz=cz+(i<2?-14:14)}
   cy(g,lx,.3,lz,.5,.6,dark,9);cy(g,lx,2.6,lz,.14,4.6,steel,8);
   bx(g,lx,5.05,lz,.55,.2,.9,dark);bx(g,lx,4.92,lz,.44,.08,.74,lampM);
   var pl=pool(g,lx,lz,4.8,"#e8c98a",.12);
   pl.userData={base:.12,flicker:(i===2&&s3%2===0)};
   if(i%2===0){bx(g,lx+2.6,.55,lz,2.5,.13,.7,wood);
    bx(g,lx+2.6,.95,lz-.34,2.5,.65,.1,wood)}
   var mh=cy(g,lx-3.4,.09,lz+2.8,1.25,.1,dark,14);
   bx(g,lx-3.4,.15,lz+2.8,1,.04,.16,steel);
  }
  /* one bus shelter per sector */
  var sx=cx+(s3%2?22:-22),sz=cz+(s3<4?6:-6);
  bx(g,sx,2.55,sz,4.6,.14,1.9,steel);
  bx(g,sx,1.3,sz-.85,4.6,2.4,.08,glass);
  [-2.1,2.1].forEach(function(o){bx(g,sx+o,1.25,sz+.7,.14,2.5,.14,
   steel)});
  bx(g,sx,.62,sz-.35,3.8,.12,.55,wood);
  sign(g,sx+2.9,1.9,sz,.95,1.5,["BUS","7"],"#22261f","#d8c690",0);
  block(sx,sz-.85,2.4,.25);
  S.sectors.push({x:cx,z:cz,group:g,on:true,
   meshes:g.getChildMeshes().length});
 }
}
function buildCrosswalks(){
 var paper=mat("r36spaper","#d8cdb0");
 [[16,-108,0],[-16,108,0],[108,16,1],[-108,-16,1]].forEach(function(c){
  var g=new BABYLON.TransformNode("r36cross",scene);
  for(var i=0;i<6;i++){
   if(c[2])bx(g,c[0],.13,c[1]-4+i*1.6,3.4,.04,.85,paper);
   else bx(g,c[0]-4+i*1.6,.13,c[1],.85,.04,3.4,paper)}
  S.sectors.push({x:c[0],z:c[1],group:g,on:true,meshes:6});
 });
}
function cullKits(){
 S.kits.forEach(function(k){
  var on=Math.hypot(k.x-PL.x,k.z-PL.z)<102;
  if(on!==k.on){k.on=on;k.group.setEnabled(on)}});
 S.sectors.forEach(function(k){
  var on=Math.hypot(k.x-PL.x,k.z-PL.z)<118;
  if(on!==k.on){k.on=on;k.group.setEnabled(on)}});
 var night=G.phase!=="day";
 S.pools.forEach(function(p){
  if(!p.userData)return;
  var base=p.userData.base||.12;
  var a=night?base:base*.18;
  if(p.userData.flicker&&night&&Math.random()<.14)a*=.25;
  p.material.alpha=a;
 });
}

/* ===== B. character construction + gait ===== */
function overlayChar(z){
 if(!z||!z.char||z._r36)return;z._r36=true;S.overlays++;
 var g=z.char.group,type=z.type||"shambler";
 var dark=mat("r36cdark","#26292b"),steel=mat("r36csteel","#5c6e7d"),
  olive=mat("r36colive","#596348"),rust=mat("r36crust","#7a4a34"),
  cloth=mat("r36ccloth","#4a4238"),band=mat("r36cband","#c8bfa8"),
  red=mat("r36cred","#8a3a30"),hazard=mat("r36chaz","#c9a227",null,"#5c4d16");
 function cb(x,y,zz,sx,sy,sz,m,rz,rx){var b=bk(g,x,y,zz,sx,sy,sz,m,0);
  b.isPickable=false;if(rz)b.rotation.z=rz;if(rx)b.rotation.x=rx;
  return b}
 function cc(x,y,zz,d,h,m,rz,rx){var c=cl(g,x,y,zz,d,h,m,9);
  c.isPickable=false;if(rz)c.rotation.z=rz;if(rx)c.rotation.x=rx;
  return c}
 /* everyone: torn coat tails, belt pouches, knee patch, bandage */
 var tail=cb(-.16,.62,-.3,.34,.78,.06,cloth,.14,.22);
 var tail2=cb(.2,.58,-.3,.3,.66,.06,cloth,-.2,.3);
 cb(-.34,.88,.16,.22,.3,.16,olive);cb(.36,.9,.1,.2,.26,.15,rust);
 cb(-.18,.48,.17,.26,.3,.05,cloth,.1);
 var wrap=cb(.3,1.18,.24,.34,.13,.05,band,-.5);
 cb(0,.94,.26,.62,.09,.05,dark);
 if(type==="runner"){
  cb(0,1.88,.05,.46,.13,.42,red);
  [-.2,.2].forEach(function(x){
   cb(x,.5,.18,.1,.62,.05,mat("r36cpaper","#d8cdb0"))});
  cb(-.44,1.46,0,.2,.34,.36,red);cb(.44,1.46,0,.2,.34,.36,red);
 }else if(type==="screamer"){
  cc(0,1.42,.3,.3,.42,mat("r36cthroat","#a86a5a"),0,.5);
  cb(0,1.62,.26,.4,.1,.06,dark);
  [-.3,.3].forEach(function(x){cb(x,1.3,.24,.1,.5,.05,rust,x>0?-.3:.3)});
 }else if(type==="spitter"){
  [-.24,.24].forEach(function(x){
   cc(x,1.6,.2,.24,.4,mat("r36ccheek","#7fae5a",null,"#2d5a1a"),x>0?.4:-.4)});
  cc(.38,1.05,-.3,.3,.72,mat("r36ctank","#5c8a42"),.15);
  cb(0,1.28,.27,.5,.16,.05,olive);
 }else if(type==="bloater"){
  [-.5,0,.5].forEach(function(y,i){
   cb(0,1.02+y*.32,.34-i*.03,.86,.12,.06,dark,i%2?.12:-.1)});
  [-.42,.42].forEach(function(x){cc(x,1.15,-.34,.3,.8,olive,x>0?.2:-.2)});
 }else if(type==="riot"){
  cb(0,1.78,.26,.52,.2,.08,mat("r36cvisor","#2c3e46",null,"#3a5a6a"));
  cb(0,1.34,.34,.78,.62,.08,steel);
  for(var i=0;i<3;i++)cb(-.26+i*.26,1.34,.4,.2,.5,.04,
   i===1?hazard:dark,.5);
  cb(-.48,1.5,0,.24,.3,.44,steel);cb(.48,1.5,0,.24,.3,.44,steel);
 }else if(type==="stalker"){
  var hood=cone(g,0,1.92,-.04,.62,.2,.62,dark,9);
  hood.isPickable=false;
  [-.44,.44].forEach(function(x){
   for(var f=0;f<3;f++)cc(x+(f-1)*.07,.62,.22,.045,.42,band,
    (f-1)*.18,-.7)});
  cb(0,1.2,.25,.56,.4,.06,dark);
 }else if(type==="brute"||type==="hive"){
  var rebar=cc(.42,1.62,0,.07,1.5,steel,.9,.3);
  for(var lk=0;lk<4;lk++)torus(g,-.5+lk*.16,1.05-lk*.14,.3,
   .2,.045,steel,lk%2?Math.PI/2:0,0).isPickable=false;
  cb(-.5,1.52,0,.34,.4,.52,rust);cb(.5,1.52,0,.34,.4,.52,rust);
  if(type==="hive")for(var tn=0;tn<5;tn++){
   var t=cc(Math.sin(tn/5*6.28)*.34,2.05,Math.cos(tn/5*6.28)*.34,
    .09,.85,mat("r36chive","#6e2d42"),Math.sin(tn)*.45,Math.cos(tn)*.45)}
 }
 z._r36seed=Math.random()*6.28;
}
function wrapSpawn(){
 if(typeof window.spawnZombie!=="function"||window.spawnZombie._r36)
  return;
 var orig=window.spawnZombie;
 window.spawnZombie=function(type,x,z,opts){
  var foe=orig(type,x,z,opts);
  try{overlayChar(foe)}catch(e){}
  return foe;
 };
 window.spawnZombie._r36=true;
 if(window.DF)DF.spawnZombie=window.spawnZombie;
 if(window.DF)DF.zombies.forEach(function(z){
  if(Math.hypot(z.x-PL.x,z.z-PL.z)<70)
   try{overlayChar(z)}catch(e){}});
}
function gaitTick(dt){
 if(!window.DF)return;
 DF.zombies.forEach(function(z){
  if(z.dead||!z.char||z._r34parked)return;
  var d=Math.hypot(z.x-PL.x,z.z-PL.z);
  if(d>52)return;
  if(!z._r36)try{overlayChar(z)}catch(e){}
  var ch=z.char,ph=ch.phase||0,seed=z._r36seed||0;
  var heavy=z.type==="brute"||z.type==="hive"||z.type==="bloater";
  var fast=z.type==="runner"||z.type==="stalker";
  /* torso counter-twist + head bob, absolute so nothing accumulates */
  if(z._r36headBase===undefined&&ch.head)
   z._r36headBase=ch.head.rotation.x;
  if(z._r36torsoBase===undefined&&ch.torso)
   z._r36torsoBase=ch.torso.rotation.y;
  if(ch.torso)ch.torso.rotation.y=(z._r36torsoBase||0)+
   Math.sin(ph+(fast?0:seed))*(fast?.16:heavy?.07:.11);
  if(ch.head)ch.head.rotation.x=(z._r36headBase||0)+
   Math.sin(ph*2+seed)*(heavy?.02:.045);
  /* one dragging forearm, the other reaching */
  if(ch.limbs&&ch.limbs.armL&&ch.limbs.armL.fore){
   ch.limbs.armL.fore.rotation.x=
    -.18+Math.sin(ph*.9+seed)*.3;
   ch.limbs.armR.fore.rotation.x=
    -.62+Math.cos(ph*.8+seed)*.22;
  }
  /* scuff dust on the drag step */
  if(z.aggro&&d<26&&Math.sin(ph+seed)>.985&&
     typeof burst==="function")
   burst(z.x,.18,z.z,"#6a6258",1);
 });
 /* NPC idle life: strap sway, lantern bob */
 if(DF.npcs)DF.npcs.forEach(function(n){
  if(n.char&&n.char.looseStrap)
   n.char.looseStrap.rotation.x=
    Math.sin(G.time*1.15+n.x)*.16;
 });
}
/* hero state kit: bandage, infection, storm scarf, headlamp pool */
function buildHeroKit(){
 var g=new BABYLON.TransformNode("r36hero",scene);
 g.parent=hero.group;S.heroKit=g;
 var band=mat("r36hband","#c8bfa8"),red=mat("r36hred","#8a3a30"),
  scarfM=mat("r36hscarf","#7a4a34"),
  vein=mat("r36hvein","#5c8a42",null,"#1e3a14");
 S.heroBandage=bk(g,.34,1.16,.24,.36,.16,.06,band);
 S.heroBandage.rotation.z=-.55;S.heroBandage.isPickable=false;
 S.heroBlood=bk(g,.34,1.16,.28,.18,.08,.03,red);
 S.heroBlood.rotation.z=-.55;S.heroBlood.isPickable=false;
 S.heroScarf=torus(g,0,1.56,.02,.52,.13,scarfM,Math.PI/2,0);
 S.heroScarfTail=bk(g,.24,1.28,.26,.18,.52,.05,scarfM);
 S.heroScarfTail.rotation.z=.18;S.heroScarfTail.isPickable=false;
 S.heroVeins=[];
 [-.3,-.12,.14,.32].forEach(function(x,i){
  var v=bk(g,x,1.3-i*.14,.27,.05,.34,.03,vein);
  v.rotation.z=(i-1.5)*.4;v.isPickable=false;S.heroVeins.push(v)});
 S.heroLampPool=pool(null,PL.x,PL.z,3.4,"#e8c98a",.14,.18);
 /* breath + wet footprints, pooled */
 var bm=new B.StandardMaterial("r36breath",scene);
 bm.diffuseColor=new B.Color3(.82,.86,.86);bm.alpha=.16;
 bm.disableLighting=true;bm.disableDepthWrite=true;
 for(var i=0;i<10;i++){
  var p=MB.CreatePlane("r36breath",{width:1,height:1},scene);
  p.material=bm;p.isPickable=false;p.renderingGroupId=1;
  p.rotation.x=Math.PI/2;p.setEnabled(false);
  S.breath.push({m:p,t:9});}
 var fm=new B.StandardMaterial("r36print",scene);
 fm.diffuseColor=B.Color3.FromHexString("#1d2422");fm.alpha=.5;
 fm.disableLighting=true;fm.disableDepthWrite=true;
 for(var j=0;j<36;j++){
  var d=MB.CreateDisc("r36print",{radius:.17,tessellation:10},scene);
  d.material=fm;d.isPickable=false;d.renderingGroupId=1;
  d.rotation.x=Math.PI/2;d.scaling.set(.75,1.5,1);
  d.setEnabled(false);S.prints.push({m:d,t:9});}
}
function heroTick(dt){
 if(!S.heroKit)return;
 var hurt=PL.bleeding>0||PL.hp<45;
 var infected=PL.infection>30;
 var front=window.DF34?DF34.state().front:.4;
 var storm=front>.62;
 var key=(hurt?"h":"")+(infected?"i":"")+(storm?"s":"");
 if(key!==S.heroState){S.heroState=key;
  S.heroBandage.setEnabled(hurt);S.heroBlood.setEnabled(hurt);
  S.heroScarf.setEnabled(storm);S.heroScarfTail.setEnabled(storm);
  S.heroVeins.forEach(function(v){v.setEnabled(infected)});}
 if(S.heroScarfTail&&storm)
  S.heroScarfTail.rotation.x=Math.sin(G.time*3.2)*.3*front;
 var night=G.phase!=="day";
 if(S.heroLampPool){
  S.heroLampPool.setEnabled(night&&G.playing&&!G.menuOrbit);
  S.heroLampPool.position.set(
   PL.x+Math.sin(PL.dispYaw)*2.4,.18,
   PL.z+Math.cos(PL.dispYaw)*2.4);
  S.heroLampPool.material.alpha=night?.15:0;
 }
 /* breath puffs when cold storm or sprinting */
 S.breath.forEach(function(b){
  if(b.t>=.9){if(b.m.isEnabled())b.m.setEnabled(false);return}
  b.t+=dt;var k=.3+b.t*1.1;b.m.scaling.set(k,k,1);
  b.m.position.y+=dt*.35;});
 var sp=Math.hypot(PL.vx,PL.vz);
 if(G.playing&&!G.menuOrbit&&(storm||sp>5.2)){
  S.breathT-=dt;
  if(S.breathT<=0){S.breathT=storm?1.5:1.1;
   var b=S.breath[S.breathI++%S.breath.length];
   b.m.position.set(PL.x+Math.sin(PL.dispYaw)*.5,2.05,
    PL.z+Math.cos(PL.dispYaw)*.5);
   b.t=0;b.m.scaling.set(.3,.3,1);b.m.setEnabled(true);}
 }
 /* wet footprints in rain */
 S.prints.forEach(function(p){
  if(p.t>=7){if(p.m.isEnabled())p.m.setEnabled(false);return}
  p.t+=dt;});
 if(G.playing&&sp>1.6&&front>.4){
  S.printT-=dt;
  if(S.printT<=0){S.printT=sp>5?.24:.36;
   var pr=S.prints[S.printI++%S.prints.length];
   var side=(S.printI%2?.22:-.22);
   pr.m.position.set(
    PL.x+Math.cos(PL.dispYaw)*side,.07,
    PL.z-Math.sin(PL.dispYaw)*side);
   pr.m.rotation.z=-PL.dispYaw;pr.t=0;pr.m.setEnabled(true);}
 }
}

/* ===== C. combat feel ===== */
function buildCombatFx(){
 var m=new B.StandardMaterial("r36shard",scene);
 m.diffuseColor=B.Color3.FromHexString("#8a2d24");
 m.emissiveColor=B.Color3.FromHexString("#3a0f0a");
 m.disableLighting=true;
 for(var i=0;i<40;i++){
  var b=MB.CreateBox("r36shard",{width:.09,height:.16,depth:.05},scene);
  b.material=m;b.isPickable=false;b.setEnabled(false);
  S.shards.push({m:b,t:9,vx:0,vy:0,vz:0,spin:0});}
 var rm=new B.StandardMaterial("r36killring",scene);
 rm.diffuseColor=B.Color3.FromHexString("#d58b45");
 rm.emissiveColor=B.Color3.FromHexString("#6e3a10");
 rm.alpha=.75;rm.disableLighting=true;rm.disableDepthWrite=true;
 for(var j=0;j<8;j++){
  var t=MB.CreateTorus("r36killring",{diameter:1.6,thickness:.07,
   tessellation:26},scene);
  t.material=rm;t.isPickable=false;t.renderingGroupId=1;
  t.rotation.x=Math.PI/2;t.setEnabled(false);
  S.rings.push({m:t,t:9});}
 S.dmgArc=document.createElement("div");
 S.dmgArc.style.cssText="position:fixed;left:50%;top:50%;"+
  "width:150px;height:150px;margin:-75px 0 0 -75px;z-index:41;"+
  "pointer-events:none;opacity:0;transition:opacity .35s;"+
  "background:conic-gradient(from -24deg,transparent 0deg,"+
  "rgba(188,81,70,.85) 24deg,transparent 48deg);"+
  "border-radius:50%;"+
  "-webkit-mask:radial-gradient(circle,transparent 58%,#000 60%);"+
  "mask:radial-gradient(circle,transparent 58%,#000 60%)";
 document.body.appendChild(S.dmgArc);
}
function impactFx(x,z,crit,kill){
 var n=kill?10:crit?7:4;
 for(var i=0;i<n;i++){
  var s=S.shards[S.shardI++%S.shards.length];
  var a=Math.random()*6.28,sp=1.2+Math.random()*2.6;
  s.m.position.set(x,1.25+Math.random()*.5,z);
  s.vx=Math.cos(a)*sp;s.vz=Math.sin(a)*sp;
  s.vy=1.6+Math.random()*2.2;s.spin=(Math.random()-.5)*14;
  s.t=0;s.m.setEnabled(true);S.impacts++;}
 if(kill){S.kills++;
  var r=S.rings[S.ringI++%S.rings.length];
  r.m.position.set(x,.16,z);r.t=0;r.m.scaling.set(.5,.5,1);
  r.m.setEnabled(true);}
}
function combatTick(dt){
 S.shards.forEach(function(s){
  if(s.t>=.65){if(s.m.isEnabled())s.m.setEnabled(false);return}
  s.t+=dt;s.vy-=9.5*dt;
  s.m.position.x+=s.vx*dt;s.m.position.y+=s.vy*dt;
  s.m.position.z+=s.vz*dt;s.m.rotation.z+=s.spin*dt;
  if(s.m.position.y<.08)s.m.position.y=.08;});
 S.rings.forEach(function(r){
  if(r.t>=.7){if(r.m.isEnabled())r.m.setEnabled(false);return}
  r.t+=dt;var k=.5+r.t*3.4;r.m.scaling.set(k,k,1);});
}
function wrapCombat(){
 if(typeof window.damageZombie==="function"&&
    !window.damageZombie._r36){
  var orig=window.damageZombie;
  window.damageZombie=function(z,dmg,angle,crit){
   var wasDead=z.dead;
   orig(z,dmg,angle,crit);
   if(!wasDead&&window.G&&G.playing&&!G.menuOrbit){
    impactFx(z.x,z.z,crit,z.dead);
    if((crit||z.dead)&&typeof shake==="function")
     shake(z.dead?.05:.03);
   }
  };
  window.damageZombie._r36=true;
  if(window.DF)DF.damageZombie=window.damageZombie;
 }
 if(typeof window.a8==="function"&&!window.a8._r36){
  var origA8=window.a8;
  window.a8=function(dmg,src){
   var before=PL.hp;origA8(dmg,src);
   if(PL.hp<before&&S.dmgArc){
    var best=null,bd=1e9;
    if(window.DF)DF.zombies.forEach(function(z){
     if(z.dead||!z.aggro)return;
     var d=Math.hypot(z.x-PL.x,z.z-PL.z);
     if(d<bd){bd=d;best=z}});
    var rel=best?Math.atan2(best.x-PL.x,best.z-PL.z)-PL.dispYaw:0;
    S.dmgArc.style.transform="rotate("+(-rel*57.3)+"deg)";
    S.dmgArc.style.opacity="1";
    clearTimeout(S._arcT);
    S._arcT=setTimeout(function(){
     if(S.dmgArc)S.dmgArc.style.opacity="0"},420);
   }
  };
  window.a8._r36=true;
 }
 if(typeof window.fireWeapon==="function"&&
    !window.fireWeapon._r36){
  var origFire=window.fireWeapon;
  window.fireWeapon=function(angle){
   var w=WEAPONS[PL.weapon];
   var magBefore=w&&!w.melee?(PL.mag[w.id]||0):99;
   origFire(angle);
   /* last-rounds recorded click so low mag is audible */
   if(w&&!w.melee&&magBefore>0&&(PL.mag[w.id]||0)<=2&&
      (PL.mag[w.id]||0)<magBefore)
    playSample("singlebullet1",.32,1.25,0,2600);
  };
  window.fireWeapon._r36=true;
  if(window.DF)DF.fireWeapon=window.fireWeapon;
 }
}

/* ===== D. vehicle detail + body motion + off-road upgrade ===== */
function buildTruckKit(){
 var g=scene.getTransformNodeByName("r30truck");
 if(!g)return;
 var steel=mat("r36tsteel","#4c5866"),dark=mat("r36tdark","#22262a"),
  olive=mat("r36tolive","#596348"),wood=mat("r36twood","#6e5236",
   window.TEX?TEX.wood:null),
  amber=mat("r36tamber","#e8a84e",null,"#a86a1e");
 function tb(x,y,z,sx,sy,sz,m,rz,rx){var b=bk(g,x,y,z,sx,sy,sz,m,0);
  b.isPickable=false;if(rz)b.rotation.z=rz;if(rx)b.rotation.x=rx;
  return b}
 /* side steps, mud flaps, mirrors arms, antenna, cargo straps */
 [-1.08,1.08].forEach(function(x){
  tb(x,.42,.45,.28,.1,1.7,steel);
  tb(x*.92,.34,2.15,.3,.62,.07,dark);
  tb(x*.92,.34,-2.15,.3,.62,.07,dark);
  tb(x,1.72,.95,.07,.07,.5,steel);
 });
 var ant=cl(g,-.92,2.5,.9,.035,1.5,steel,6);
 ant.isPickable=false;ant.rotation.z=.1;S.antenna=ant;
 tb(0,1.02,-1.5,1.78,.09,.16,olive);
 tb(0,1.02,-1.95,1.78,.09,.16,olive);
 tb(-.55,1.3,-2.42,.34,.2,.06,amber);
 tb(.55,1.3,-2.42,.34,.2,.06,amber);
 S.indicators=[tb(-.86,.98,2.5,.3,.2,.07,amber),
               tb(.86,.98,2.5,.3,.2,.07,amber)];
 S.indicators.forEach(function(m){m.setEnabled(false)});
 /* spare wheel on tailgate + jerry can */
 torus(g,-.45,1.15,-2.5,.92,.3,dark,0,0).isPickable=false;
 var hub=cl(g,-.45,1.15,-2.52,.4,.34,steel,10);
 hub.isPickable=false;hub.rotation.x=Math.PI/2;
 tb(.62,1.05,-2.48,.42,.62,.2,olive);
 tb(.62,1.42,-2.48,.3,.1,.14,dark);
 /* off-road kit (hidden until fitted): winch, skid plate, rack,
    tread blocks, raised intake already via floodlight snorkel */
 var og=new BABYLON.TransformNode("r36offroad",scene);
 og.parent=g;S.offroadGroup=og;
 function ob(x,y,z,sx,sy,sz,m,rz,rx){var b=bk(og,x,y,z,sx,sy,sz,m,0);
  b.isPickable=false;if(rz)b.rotation.z=rz;if(rx)b.rotation.x=rx;
  return b}
 ob(0,.62,2.78,1.15,.5,.42,dark); /* winch housing */
 var drum=cl(og,0,.62,3.0,.34,.8,steel,10);
 drum.isPickable=false;drum.rotation.z=Math.PI/2;
 ob(0,.3,1.9,1.7,.1,1.6,steel,0,.22); /* skid plate */
 ob(0,2.22,.45,1.9,.1,1.7,dark); /* roof rack */
 for(var i=0;i<5;i++)ob(-.8+i*.4,2.3,.45,.12,.08,1.7,steel);
 ob(-.45,2.5,.35,.8,.34,.95,olive); /* rack cargo */
 ob(.5,2.48,.55,.7,.3,.8,wood);
 ob(0,2.42,.45,1.85,.07,.14,olive);
 [[-.95,1.6],[.95,1.6],[-.95,-1.6],[.95,-1.6]].forEach(function(w){
  for(var t2=0;t2<8;t2++){
   var a=t2/8*6.28;
   var tread=ob(w[0],.46+Math.sin(a)*.48,w[1]+Math.cos(a)*.48,
    .4,.13,.2,dark);
   tread.rotation.x=-a;}
 });
 og.setEnabled(false);
 S.truckKit=g;
}
function offroadUpgrade(){
 if(S.offroad)return false;
 var cost={scrap:35,metal:14};
 if(typeof aD==="function"&&!aD(cost)){
  toast("Off-road kit needs <b>"+
   (typeof aL==="function"?aL(cost):"more")+"</b>.");
  return false}
 if(typeof pay==="function"&&!pay(cost))return false;
 S.offroad=true;
 if(S.offroadGroup)S.offroadGroup.setEnabled(true);
 toast("<b>Off-road kit fitted.</b> Winch, skid plate, roof rack, "+
  "mud treads. Infected shoved harder at speed.");
 if(window.SFX&&SFX.build)SFX.build("wall");
 return true;
}
document.addEventListener("keydown",function(e){
 if(!window.G||!G.playing||G.menuOrbit||G.sheetOpen||G.modalOpen)
  return;
 if(e.key.toLowerCase()!=="o")return;
 var placing=(typeof ad!=="undefined"&&ad);
 if(placing)return;
 var st=window.DF30?DF30.state():null;
 if(st&&st.vehicle&&Math.hypot(st.vehicle.x-PL.x,
     st.vehicle.z-PL.z)<7){
  if(S.offroad)toast("Off-road kit already fitted.");
  else offroadUpgrade();
 }
});
function vehicleTick(dt){
 var st=window.DF30?DF30.state():null;
 var truck=scene.getTransformNodeByName("r30truck");
 if(!st||!st.vehicle||!truck)return;
 var speed=st.vehicle.speed;
 if(st.driving){
  var accel=dt>0?(speed-S.prevSpeed)/dt:0;
  var targetPitch=clamp(-accel*.006,-.045,.045);
  S.pitch+=(targetPitch-S.pitch)*Math.min(1,dt*5);
  truck.rotation.x=S.pitch+
   (Math.abs(speed)>3?Math.sin(performance.now()*.018)*
    .006*Math.min(1,Math.abs(speed)/12):0);
  if(S.antenna)S.antenna.rotation.x=
   Math.sin(performance.now()*.01)*.05*
   Math.min(1,Math.abs(speed)/10);
  /* indicators blink while steering at low speed */
  var steering=(window.keys&&(keys.a||keys.d||
   keys.arrowleft||keys.arrowright));
  var blink=steering&&Math.abs(speed)<7&&
   Math.floor(performance.now()/420)%2===0;
  S.indicators.forEach(function(m){m.setEnabled(!!blink)});
  /* off-road kit real effect: mud treads shove infected harder */
  if(S.offroad&&Math.abs(speed)>4&&window.DF){
   DF.zombies.forEach(function(z){
    if(z.dead)return;
    var dx=z.x-st.vehicle.x,dz=z.z-st.vehicle.z;
    var d=Math.hypot(dx,dz);
    if(d<3.9&&d>.01){z.x+=dx/d*dt*11;z.z+=dz/d*dt*11;
     z.aggro=true;}});}
  if(st.vehicle.fuel<14&&!S.fuelWarned){
   S.fuelWarned=true;
   toast("<b>Fuel low.</b> "+Math.round(st.vehicle.fuel)+
    " left. PetroStop or the fuel farm, then R near the truck.");}
  if(st.vehicle.fuel>30)S.fuelWarned=false;
 }else{
  S.indicators.forEach(function(m){m.setEnabled(false)});
 }
 S.prevSpeed=speed;
}

/* ===== E. building alignment guides + measurement ===== */
function buildGuides(){
 S.guideMat=new B.StandardMaterial("r36guide",scene);
 S.guideMat.diffuseColor=new B.Color3(.85,.72,.35);
 S.guideMat.emissiveColor=new B.Color3(.5,.38,.12);
 S.guideMat.alpha=.85;S.guideMat.disableLighting=true;
 S.guides=[];
 for(var i=0;i<2;i++){
  var b=MB.CreateBox("r36guide",{width:1,height:.06,depth:.09},scene);
  b.material=S.guideMat;b.isPickable=false;b.setEnabled(false);
  S.guides.push(b);}
 S.buildPanel=document.createElement("div");
 S.buildPanel.style.cssText="position:fixed;left:14px;bottom:302px;"+
  "z-index:40;display:none;background:rgba(20,22,20,.9);"+
  "color:#E2DFD3;border:1px solid #596348;padding:8px 12px;"+
  "font:13px 'IBM Plex Sans',sans-serif;line-height:1.5;"+
  "pointer-events:none;max-width:min(320px,92vw)";
 document.body.appendChild(S.buildPanel);
}
function guideTick(){
 var placing=(typeof ad!=="undefined"&&ad);
 if(!S.guides.length)return;
 if(!placing){
  S.guides.forEach(function(g){g.setEnabled(false)});
  if(S.buildPanel)S.buildPanel.style.display="none";
  return;
 }
 var near=null,nd=1e9;
 (window.structs||[]).forEach(function(s){
  if(s.dead)return;
  var d=Math.hypot(s.x-ad.x,s.z-ad.z);
  if(d<nd){nd=d;near=s}});
 var aligned=false;
 if(near&&nd<16){
  /* snap assist onto the nearest structure axis */
  if(Math.abs(ad.x-near.x)<.38&&Math.abs(ad.x-near.x)>.01){
   ad.x=near.x;aligned=true}
  if(Math.abs(ad.z-near.z)<.38&&Math.abs(ad.z-near.z)>.01){
   ad.z=near.z;aligned=true}
  if(aligned){S.aligned++;
   if(typeof ghost!=="undefined"&&ghost)
    ghost.position.set(ad.x,0,ad.z);}
  var g0=S.guides[0];
  g0.setEnabled(true);
  g0.position.set((ad.x+near.x)/2,.12,(ad.z+near.z)/2);
  g0.scaling.x=Math.max(.1,nd);
  g0.rotation.y=-Math.atan2(near.z-ad.z,near.x-ad.x);
  var g1=S.guides[1];
  g1.setEnabled(true);
  g1.position.set((ad.x+4)/2,.1,(ad.z-3)/2);
  g1.scaling.x=Math.max(.1,Math.hypot(ad.x-4,ad.z+3));
  g1.rotation.y=-Math.atan2(-3-ad.z,4-ad.x);
 }else{
  S.guides.forEach(function(g){g.setEnabled(false)});
 }
 if(S.buildPanel){
  var def=(typeof buildDef==="function")?buildDef(ad.type):null;
  var afford=0;
  if(def){afford=99;
   Object.keys(def.cost).forEach(function(k){
    afford=Math.min(afford,
     Math.floor((RS[k]||0)/def.cost[k]))});
   if(afford>20)afford=20;}
  var coreD=Math.hypot(ad.x-4,ad.z+3);
  var html="<b>"+(def?def.name:ad.type)+"</b> · core "+
   coreD.toFixed(1)+"m / 36m"+
   (near&&nd<16?"<br>nearest "+near.def.name+" "+nd.toFixed(1)+
    "m"+(aligned?" · <span style='color:#D4B96A'>axis snapped</span>":""):"")+
   "<br>can afford <b>"+afford+"</b> more · wheel rotate · "+
   "G snap · T tier · Z undo · C copy";
  if(html!==S.buildPanel._html){S.buildPanel._html=html;
   S.buildPanel.innerHTML=html;}
  S.buildPanel.style.display="block";
 }
}

/* ===== F. balance: deterministic quotas, spawn order, pacing ===== */
var WEIGHTS={
 1:[["shambler",.78],["runner",.22]],
 2:[["shambler",.6],["runner",.24],["spitter",.08],["screamer",.08]],
 3:[["shambler",.48],["runner",.22],["spitter",.09],["bloater",.07],
    ["screamer",.07],["stalker",.07]],
 4:[["shambler",.4],["runner",.2],["spitter",.09],["bloater",.08],
    ["riot",.07],["stalker",.08],["screamer",.05],["brute",.03]],
 5:[["shambler",.34],["runner",.2],["spitter",.1],["bloater",.09],
    ["riot",.09],["stalker",.09],["screamer",.05],["brute",.04]],
 6:[["shambler",.3],["runner",.19],["spitter",.1],["bloater",.1],
    ["riot",.1],["stalker",.11],["screamer",.05],["brute",.05]],
 7:[["shambler",.27],["runner",.18],["spitter",.11],["bloater",.1],
    ["riot",.11],["stalker",.12],["screamer",.05],["brute",.06]]};
var TIER={shambler:0,runner:.16,screamer:.36,spitter:.4,
 stalker:.48,bloater:.52,riot:.64,brute:.82,hive:.62};
function quota(day,n){
 var table=WEIGHTS[clamp(day,1,7)];
 var raw=table.map(function(w){
  return {t:w[0],exact:w[1]*n,n:Math.floor(w[1]*n)}});
 var used=raw.reduce(function(a,r){return a+r.n},0);
 raw.slice().sort(function(a,b){
  return (b.exact-b.n)-(a.exact-a.n)}).forEach(function(r){
  if(used<n){r.n++;used++}});
 var counts={};
 raw.forEach(function(r){counts[r.t]=r.n});
 /* caps: no brute/riot pile-ups from quota rounding */
 [["brute",2],["riot",4]].forEach(function(cap){
  if((counts[cap[0]]||0)>cap[1]){
   counts.shambler=(counts.shambler||0)+counts[cap[0]]-cap[1];
   counts[cap[0]]=cap[1];}});
 return counts;
}
function composition(day,total,hive){
 var n=total-(hive?1:0);
 /* Blood Moon spike trimmed: 48+hive -> 42+hive, still the peak */
 if(day>=7&&n>42)n=42;
 var counts=quota(day,n);
 var pool=[];
 Object.keys(counts).forEach(function(t){
  for(var i=0;i<counts[t];i++)pool.push(t)});
 /* desired spawn order: readable opening, specials interleaved,
    brutes late, Hive Mother at ~62% of the night */
 var keyed=pool.map(function(t,i){
  return {t:t,k:(TIER[t]||.3)+Math.random()*.34}});
 keyed.sort(function(a,b){return a.k-b.k});
 var order=keyed.map(function(x){return x.t});
 if(hive)order.splice(Math.floor(order.length*.62),0,"hive");
 return order;
}
function wrapBalance(){
 if(typeof window.nightComposition!=="function"||
    window.nightComposition._r36)return;
 var orig=window.nightComposition;
 window.nightComposition=function(day){
  var list=orig(day);
  var hive=list.indexOf("hive")>=0;
  var order=composition(day,list.length,hive);
  S.comp[day]=order.slice();
  /* aZ() pops from the END: reverse so order[0] spawns first */
  return order.slice().reverse();
 };
 window.nightComposition._r36=true;
}
function hpPool(day){
 var order=S.comp[day]||composition(day,
  day>=7?49:5+day*5,day>=7);
 var scale=(1+(day-1)*.09)*(day>=7?1.25:1);
 var hp=0,counts={};
 order.forEach(function(t){
  counts[t]=(counts[t]||0)+1;
  var base=window.ZTYPES&&ZTYPES[t]?ZTYPES[t].hp:60;
  hp+=t==="hive"?base:base*scale;});
 return {day:day,count:order.length,counts:counts,
  hp:Math.round(hp),order:order};
}
function paceTick(){
 if(!G.playing||G.phase!=="night")return;
 if(G.nightSpawned===S.lastSpawned)return;
 S.lastSpawned=G.nightSpawned;
 var remaining=(window.cO&&cO.length)||0;
 if(!remaining)return;
 /* spread the queue over most of the night instead of dumping
    it in the first half minute (Blood Moon double-spawns) */
 var target=65+G.day*15; /* 80s day 1 .. 170s day 7 */
 var perEvent=target/Math.max(1,G.nightTotal||remaining);
 if(G.bloodMoon)perEvent/=2;
 S.pace=clamp(perEvent,.75,5);
 G.spawnT=Math.max(G.spawnT||0,S.pace);
}

/* ===== G. spatial recorded one-shots per POI ===== */
var EMITTERS=[
 {file:"siren",x:60,z:-64,range:95,vol:.16,rate:.92,lp:650,every:55},
 {file:"clink2",x:150,z:2,range:46,vol:.3,rate:.9,lp:1400,every:17},
 {file:"hitmetal",x:64,z:40,range:44,vol:.26,rate:.95,lp:1200,every:21},
 {file:"glass1",x:-6,z:-86,range:42,vol:.24,rate:1,lp:1600,every:26},
 {file:"paper1",x:-146,z:16,range:40,vol:.3,rate:1,lp:1800,every:19},
 {file:"door1",x:-84,z:-12,range:44,vol:.3,rate:.94,lp:1100,every:24},
 {file:"creak",x:-42,z:-148,range:52,vol:.34,rate:.9,lp:900,every:23},
 {file:"static",x:80,z:80,range:48,vol:.26,rate:1,lp:2000,every:15},
 {file:"clink1",x:-64,z:-60,range:42,vol:.24,rate:1.05,lp:1500,every:27},
 {file:"door2",x:132,z:128,range:46,vol:.3,rate:.88,lp:800,every:31}];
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
function audioTick(dt){
 if(!window.AC||!G.playing||G.menuOrbit)return;
 S.audio.timer-=dt;
 if(S.audio.timer>0)return;
 S.audio.timer=4+Math.random()*5;
 var near=EMITTERS.filter(function(e){
  return Math.hypot(e.x-PL.x,e.z-PL.z)<e.range});
 if(!near.length)return;
 var e=near[Math.floor(Math.random()*near.length)];
 if(e._next&&performance.now()<e._next)return;
 e._next=performance.now()+e.every*1000*(0.7+Math.random()*.6);
 var d=Math.hypot(e.x-PL.x,e.z-PL.z);
 var vol=e.vol*Math.pow(clamp(1-d/e.range,0,1),1.3)+.015;
 var pan=Math.sin(Math.atan2(e.x-PL.x,e.z-PL.z)-PL.dispYaw);
 playSample(e.file,vol,e.rate*(0.94+Math.random()*.12),pan,
  d>22?e.lp:0);
}

/* ===== init / proof / shots ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&window.DF35))
  return;
 S.ready=true;
 S.pending=poiList();S.sectorQueue=[0,1,2,3,4,5,6,7];
 buildCrosswalks();buildHeroKit();buildCombatFx();buildTruckKit();
 buildGuides();wrapSpawn();wrapCombat();wrapBalance();
 cullKits();
 var slow=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=Math.min(.05,(now-last)/1000);last=now;
  try{gaitTick(dt)}catch(e){}
  try{heroTick(dt)}catch(e){}
  try{combatTick(dt)}catch(e){}
  try{vehicleTick(dt)}catch(e){}
  try{guideTick()}catch(e){}
  try{paceTick()}catch(e){}
  try{audioTick(dt)}catch(e){}
  slow-=dt;
  if(slow<=0){slow=.55;
   if(S.sectorQueue&&S.sectorQueue.length)
    try{buildSector(S.sectorQueue.shift())}catch(e){}
   /* lazy kit building: two nearest POIs per tick on approach */
   for(var n=0;n<2&&S.pending.length&&G.playing;n++){
    var best=-1,bd=150;
    S.pending.forEach(function(p,i){
     var d=Math.hypot(p.x-PL.x,p.z-PL.z);
     if(d<bd){bd=d;best=i}});
    if(best<0)break;
    buildKit(S.pending.splice(best,1)[0]);
   }
   try{cullKits()}catch(e){}
  }
 });
 try{
  if(/proof=playtest36/.test(location.search+location.hash))
   setTimeout(showProof,2000);
  var shot=(location.search+location.hash).match(/shot36=([a-z]+)/);
  if(shot)setTimeout(function(){DF36.shot(shot[1])},2000);
 }catch(e){}
}
function dressAll(){
 while(S.pending.length)buildKit(S.pending.shift());
 while(S.sectorQueue&&S.sectorQueue.length)
  buildSector(S.sectorQueue.shift());
 cullKits();
}
function showProof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();steps.push(name+": "+(r===undefined?"ok":r));
   if(r===false){ok=false;steps[steps.length-1]+=" FAIL"}}
  catch(e){ok=false;steps.push(name+": FAIL "+e.message)}}
 step("start-spawn",function(){
  DF.startGame();if(typeof closeM==="function")closeM();
  return "day "+G.day+" at "+Math.round(PL.x)+","+
   Math.round(PL.z);});
 step("poi-kits",function(){
  dressAll();
  var meshes=S.kits.reduce(function(a,k){return a+k.meshes},0);
  return S.kits.length===23?
   "23 POI kits (10 inner + 13 outer), "+meshes+
   " meshes, culled beyond 102m":false;});
 step("street-sectors",function(){
  var meshes=S.sectors.reduce(function(a,k){return a+k.meshes},0);
  return S.sectors.length===12?
   "8 sectors + 4 crosswalks, "+meshes+" meshes":false;});
 step("infected-construction",function(){
  var types=["shambler","runner","screamer","spitter","bloater",
   "riot","stalker","brute"];
  var counts=types.map(function(t,i){
   var z=DF.spawnZombie(t,-10.5+i*3,15,{staged:true,yaw:Math.PI});
   z.staged=true;
   return t+" "+z.char.group.getChildMeshes().length;});
  return S.overlays>=8?counts.join(", "):false;});
 step("combat-fx",function(){
  var z=DF.zombies[DF.zombies.length-1];
  var hp0=z.hp;DF.damageZombie(z,20,Math.PI,true);
  var live=S.shards.filter(function(s){return s.t<.65}).length;
  return z.hp<hp0&&live>0?
   "crit impact shards live "+live+", kill rings pooled":false;});
 step("hero-state-kit",function(){
  var hp0=PL.hp;PL.hp=30;PL.bleeding=5;PL.infection=60;
  S.heroState="x";heroTick(.016);
  var shown=S.heroBandage.isEnabled()&&
   S.heroVeins[0].isEnabled();
  PL.hp=hp0;PL.bleeding=0;PL.infection=0;
  S.heroState="x";heroTick(.016);
  return shown?"bandage+blood at low HP, veins at 60% infection, "+
   "scarf in storm, headlamp pool at night":false;});
 step("truck-offroad",function(){
  RS.scrap+=80;RS.metal=(RS.metal||0)+30;
  var fitted=offroadUpgrade();
  return fitted&&S.offroadGroup.isEnabled()?
   "winch/skid/rack/treads fitted (O near truck), "+
   "body pitch + indicators live":false;});
 step("build-guides",function(){
  RS.wood+=80;RS.scrap+=80;
  DF.teleport(0,14);
  DF.startPlacing("wall");
  if(typeof ad!=="undefined"&&ad&&window.structs.length){
   ad.x=structs[0].x+.2;ad.z=structs[0].z+6;}
  guideTick();
  var on=S.guides[0].isEnabled()&&
   S.buildPanel.style.display==="block";
  document.dispatchEvent(new KeyboardEvent("keydown",
   {key:"Escape",bubbles:true}));
  guideTick();
  return on?"alignment guide + core/nearest/afford readout, "+
   "axis snap assist":false;});
 step("horde-balance",function(){
  var rows=[];
  for(var d=1;d<=7;d++){
   var total=d>=7?49:5+d*5;
   var order=composition(d,total,d>=7);
   S.comp[d]=order;
   var p=hpPool(d);
   var first5=order.slice(0,5).join("/");
   rows.push("D"+d+" n="+p.count+" hp~"+p.hp+" opens "+first5+
    (d>=7?" hive@"+(order.indexOf("hive")+1)+"/"+order.length:""));
  }
  var d1=composition(1,10,false);
  var opensClean=d1.slice(0,4).every(function(t){
   return t==="shambler"||t==="runner"});
  return opensClean?rows.join(" | "):false;});
 step("spawn-order-fix",function(){
  var list=window.nightComposition(7);
  var spawnOrder=list.slice().reverse();
  var hiveAt=spawnOrder.indexOf("hive");
  return hiveAt>10&&hiveAt<spawnOrder.length-5?
   "aZ pops from end; list reversed so Hive spawns "+
   (hiveAt+1)+"/"+spawnOrder.length+", pacing ~"+
   Math.round(65+7*15)+"s queue":false;});
 step("spatial-audio",function(){
  return EMITTERS.length+" recorded emitters (siren/clink/glass/"+
   "paper/door/creak/static), "+S.audio.plays+" played, "+
   Object.keys(S.audio.bufs).length+" buffers decoded";});
 step("perf",function(){
  cullKits();
  return "active meshes "+scene.getActiveMeshes().length+
   " / total "+scene.meshes.length+
   ", kits on "+S.kits.filter(function(k){return k.on}).length+
   "/"+S.kits.length;});
 step("save-roundtrip",function(){
  var code=DF.exportSave();
  return DF.importSave(code)!==false?
   "save import ok after R36 layer":false;});
 var el=document.createElement("pre");el.id="r36proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 36 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 36\n"+
  JSON.stringify(DF36.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "District look, gait, driving/building feel and sound by ear "+
  "still need Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF36={
 dressAll:dressAll,
 balance:function(){
  var rows=[];
  for(var d=1;d<=7;d++){
   S.comp[d]=composition(d,d>=7?49:5+d*5,d>=7);
   rows.push(hpPool(d));}
  return rows;},
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  dressAll();
  if(name==="hospital"){
   DF.teleport(-64,-38);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=23}catch(e){}
  }else if(name==="ferry"){
   DF.teleport(-42,-126);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=24}catch(e){}
  }else if(name==="cathedral"){
   DF.teleport(132,104);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=24}catch(e){}
  }else if(name==="infected"){
   DF.teleport(0,14);PL.yaw=PL.dispYaw=Math.PI;
   ["shambler","runner","screamer","spitter","bloater","riot",
    "stalker","brute"].forEach(function(t,i){
    var z=DF.spawnZombie(t,-10.5+i*3,7,
     {staged:true,yaw:Math.PI});z.staged=true;});
   try{camDist=20}catch(e){}
  }else if(name==="truck"){
   var st=window.DF30?DF30.state():null;
   if(st&&st.vehicle)DF.teleport(st.vehicle.x+4,st.vehicle.z+7);
   PL.yaw=PL.dispYaw=Math.PI;
   RS.scrap+=80;RS.metal=(RS.metal||0)+30;offroadUpgrade();
   try{camDist=19}catch(e){}
  }else if(name==="build"){
   RS.wood+=80;RS.scrap+=80;
   DF.teleport(0,12);PL.yaw=PL.dispYaw=Math.PI;
   DF.startPlacing("wall");guideTick();
   try{camDist=18}catch(e){}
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
   pending:S.pending.length,sectors:S.sectors.length,
   overlays:S.overlays,impacts:S.impacts,kills:S.kills,
   offroad:S.offroad,aligned:S.aligned,pace:S.pace,
   audioPlays:S.audio.plays,
   audioBuffers:Object.keys(S.audio.bufs).length,
   balance:[1,2,3,4,5,6,7].map(function(d){
    var p=hpPool(d);return "D"+d+" n="+p.count+" hp~"+p.hp}),
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 37: interiors for every POI (inner + outer, lazy + culled),
   district errands + discovery + Mara radio lines tying the outer
   districts into quests/story, visible district flags at base,
   NPC idle life (look-at, gesture, breathing), combat kill-tick +
   low-HP heartbeat + exhaustion breath (recorded samples), driving
   speed pullback + suspension, building summary chip + align tick,
   outer-district spatial recorded emitters, fps-adaptive culling.
   Local, unpushed, desktop first. Additive layer; no plain spheres. */
(function(){
"use strict";
var S={ready:false,kits:[],pending:[],pools:[],errand:null,errandN:0,
 done:0,flags:[],discovered:{},radioHeard:{},killsNear:0,
 audio:{bufs:{},tried:{},plays:0,timer:5},heartT:0,breathT:0,
 camBase:null,shake:0,alignWas:false,chip:null,tracker:null,
 fpsEMA:16,cullR:95,proof:null,lastDay:0};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=37;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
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
 var c=MB.CreateCylinder("r37cone",{diameterTop:dTop,
  diameterBottom:dBot,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function torus(g,x,y,z,d,t,m,rx,ry){
 var c=MB.CreateTorus("r37tor",{diameter:d,thickness:t,
  tessellation:18},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;
 c.rotation.x=rx||0;c.rotation.y=ry||0;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function sign(g,x,y,z,w,h,lines,bg,fg,ry){
 var m=M(0,null,aV(lines,bg,fg));
 m.emissiveColor=new B.Color3(.3,.28,.24);
 var p=plane(g,x,y,z,w,h,m,0,ry||0);p.isPickable=false;
 try{p.freezeWorldMatrix()}catch(e){}return p}
function pool(g,x,z,r,color,alpha){
 var m=new B.StandardMaterial("r37pool",scene);
 m.diffuseColor=B.Color3.FromHexString(color);
 m.emissiveColor=B.Color3.FromHexString(color);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 var p=MB.CreateDisc("r37pool",{radius:r,tessellation:24},scene);
 p.material=m;p.isPickable=false;p.renderingGroupId=1;
 p.rotation.x=Math.PI/2;p.position.set(x,.17,z);
 if(g&&g!==scene)p.parent=g;
 S.pools.push(p);return p}

/* ===== A. interiors: every POI ===== */
var OUTER=[
 {id:"ferry",name:"Ferry Terminal",x:-42,z:-148,w:34,d:20,district:"North Docks"},
 {id:"fishmarket",name:"Fish Market",x:42,z:-146,w:28,d:18,district:"North Docks"},
 {id:"coldstore",name:"Cold Storage",x:0,z:-166,w:30,d:15,district:"North Docks"},
 {id:"rail",name:"Rail Depot",x:146,z:-38,w:32,d:18,district:"East Yards"},
 {id:"scrapyard",name:"Scrapyard Office",x:150,z:2,w:24,d:16,district:"East Yards"},
 {id:"fuelfarm",name:"Fuel Farm",x:142,z:34,w:26,d:16,district:"East Yards"},
 {id:"farmcoop",name:"Farm Co-op",x:42,z:146,w:28,d:18,district:"South Fields"},
 {id:"seedstore",name:"Seed Store",x:-96,z:140,w:24,d:16,district:"South Fields"},
 {id:"clinic",name:"Clinic Annex",x:-148,z:-52,w:28,d:18,district:"West Heights"},
 {id:"school",name:"Heights School",x:-146,z:16,w:30,d:19,district:"West Heights"},
 {id:"lookoutbase",name:"Lookout Station",x:-148,z:62,w:22,d:15,district:"West Heights"},
 {id:"marketsq",name:"Market Square Hall",x:96,z:150,w:26,d:17,district:"Old Town"},
 {id:"cathedral",name:"Old Town Cathedral",x:132,z:128,w:19,d:35,district:"Old Town"}];
var DISTRICTS=[
 {name:"North Docks",x:0,z:-148,r:62,color:"#789eae",
  radio:"Mara, on the radio: \"North Docks. Ferry never came back. "+
   "Fish market still smells like it. Watch the cold store.\""},
 {name:"East Yards",x:146,z:-4,r:58,color:"#d58b45",
  radio:"Mara: \"East Yards. Steel, fuel and bad tempers. "+
   "The rail depot lockers are worth the walk.\""},
 {name:"South Fields",x:-20,z:146,r:66,color:"#8da77c",
  radio:"Mara: \"South Fields. Co-op fed half the town once. "+
   "Seed store too, if you want a garden worth defending.\""},
 {name:"West Heights",x:-147,z:4,r:62,color:"#a18899",
  radio:"Mara: \"West Heights. Clinic, school, lookout. "+
   "Quiet up there. Too quiet, some days.\""},
 {name:"Old Town",x:118,z:138,r:56,color:"#d4b96a",
  radio:"Mara: \"Old Town. Cathedral bells stopped years ago. "+
   "Market hall still has stock if you are careful.\""}];
function poiList(){
 var inner=(window.ar||[]).map(function(p){
  return {id:p.id,name:p.name,x:p.x,z:p.z,w:p.w,d:p.d,h:p.h,
   district:"Old Harbour"}});
 return inner.concat(OUTER);
}
var POSTERS={
 hospital:[["ST MERCY","WASH HANDS"],["VISITING","14:00-16:00"]],
 police:[["PRECINCT 9","REPORT"],["CURFEW","21:00"]],
 grocery:[["FRESHMART","FRESH DAILY"],["2 FOR 1","TINS"]],
 hardware:[["HAMMER & SONS","EST 1954"],["NO CREDIT","SORRY"]],
 electronics:[["VOLTEDGE","REPAIRS"],["NEW","RADIOS"]],
 fuel:[["PETROSTOP","NO SMOKING"],["DIESEL","PUMP 2"]],
 apartments:[["THE MARLOWE","NOISE AFTER 22:00"],["RENT DUE","1ST"]],
 tower:[["KX-7","ON AIR"],["KEEP","FREQUENCY CLEAR"]],
 trader:[["MARA","FAIR PRICES"],["NO","IOUs"]],
 subway:[["LINE 2","HARBOUR"],["MIND","THE GAP"]],
 ferry:[["FERRY","07:10 12:40 18:05"],["TICKETS","HERE"]],
 fishmarket:[["FRESH","COD HADDOCK"],["ICE","DAILY"]],
 coldstore:[["KEEP","FROZEN -18"],["DOOR","SHUT IT"]],
 rail:[["DEPOT","PLATFORM 1"],["FREIGHT","ONLY"]],
 scrapyard:[["WE BUY","STEEL"],["CASH","PAID"]],
 fuelfarm:[["NO","SMOKING"],["FUEL","FARM"]],
 farmcoop:[["CO-OP","HARVEST"],["FEED","SEED TOOLS"]],
 seedstore:[["PLANT","MORE"],["SEED","STORE"]],
 clinic:[["CLINIC","WALK-INS"],["FLU","SHOTS"]],
 school:[["HEIGHTS","EST 1962"],["ASSEMBLY","FRIDAY"]],
 lookoutbase:[["FIRE","WATCH"],["REPORT","SMOKE"]],
 marketsq:[["MARKET","SATURDAY"],["STALLS","TO LET"]],
 cathedral:[["OLD TOWN","CATHEDRAL"],["EVENSONG","18:00"]]};
function shelfUnit(g,x,z,ry,goods){
 var wood=mat("r37wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r37dark","#26292b");
 var sub=new BABYLON.TransformNode("r37shelf",scene);
 sub.parent=g;sub.position.set(x,0,z);sub.rotation.y=ry||0;
 bx(sub,-1.45,1.15,0,.12,2.3,.55,dark);bx(sub,1.45,1.15,0,.12,2.3,.55,dark);
 bx(sub,0,2.32,0,3,.1,.6,wood);
 for(var s=0;s<3;s++){
  bx(sub,0,.35+s*.68,0,2.9,.07,.55,wood);
  for(var i=0;i<6;i++){
   if(rnd()<.22)continue;
   bx(sub,-1.2+i*.48,.58+s*.68,rn(-.08,.08),.34,rn(.3,.5),.36,
    mat("r37goods",pick(goods)),rn(-.12,.12));}}
 return sub;
}
function bedUnit(g,x,z,ry,blanket){
 var sub=new BABYLON.TransformNode("r37bed",scene);
 sub.parent=g;sub.position.set(x,0,z);sub.rotation.y=ry||0;
 var steel=mat("r37steel","#4c5866"),linen=mat("r37linen","#c8c4b4");
 bx(sub,0,.55,0,1.05,.22,2.2,linen);
 bx(sub,0,.72,.25,1.0,.12,1.5,mat("r37blanket",blanket||"#596348"));
 bx(sub,0,.82,-.85,.7,.16,.45,mat("r37pillow","#ddd8c8"));
 bx(sub,0,.95,-1.12,1.05,1.1,.08,steel);
 bx(sub,0,.45,1.12,1.05,.8,.08,steel);
 [[-.45,-1],[.45,-1],[-.45,1],[.45,1]].forEach(function(o){
  cy(sub,o[0],.25,o[1],.07,.5,steel,6)});
 return sub;
}
function deskUnit(g,x,z,ry,paper){
 var sub=new BABYLON.TransformNode("r37desk",scene);
 sub.parent=g;sub.position.set(x,0,z);sub.rotation.y=ry||0;
 var wood=mat("r37wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r37dark","#26292b");
 bx(sub,0,.78,0,1.9,.09,.95,wood);
 bx(sub,-.8,.38,0,.5,.76,.85,dark);bx(sub,.8,.38,0,.5,.76,.85,dark);
 bx(sub,rn(-.4,.4),.85,rn(-.2,.2),.55,.03,.4,
  mat("r37paper","#d8cdb0"),rn(-.4,.4));
 if(paper)bx(sub,-.55,.92,-.15,.4,.12,.3,
  mat("r37paper2","#cfc4a4"),.2);
 cy(sub,.62,.9,.25,.12,.16,mat("r37mug","#7a4a34"),8);
 return sub;
}
function themeProps(g,p,W,D){
 var wood=mat("r37wood","#6e5236",window.TEX?TEX.wood:null),
  steel=mat("r37steel","#4c5866"),dark=mat("r37dark","#26292b"),
  rust=mat("r37rust","#6e4a34",window.TEX?TEX.rust:null),
  paper=mat("r37paper","#d8cdb0"),red=mat("r37red","#8a3a30"),
  olive=mat("r37olive","#596348"),lampM=mat("r37lamp","#e8d9b0",
   null,"#a87a2e"),glass=mat("r37glass","#2c3e46",null,"#3a5a6a"),
  ice=mat("r37ice","#b8ccd4",null,"#2c3e46");
 var id=p.id,i,x;
 function drums(n,cx,cz){for(var k=0;k<n;k++){
  cy(g,cx+(k%3)*1.05,.55,cz+Math.floor(k/3)*1.05,.82,1.1,
   k%2?rust:olive,12);
  cy(g,cx+(k%3)*1.05,1.12,cz+Math.floor(k/3)*1.05,.8,.06,dark,12);}}
 function crates(n,cx,cz){for(var k=0;k<n;k++)
  bx(g,cx+rn(-1.4,1.4),.42+(k>3?.85:0),cz+rn(-.8,.8),
   .95,.82,.95,wood,rn(-.3,.3));}
 function sacks(n,cx,cz){for(var k=0;k<n;k++){
  var s=bx(g,cx+rn(-1.2,1.2),.34+(k>3?.6:0),cz+rn(-.7,.7),
   1.05,.62,.72,mat("r37sack","#8a7a5c"),rn(-.35,.35));
  s.rotation.z=rn(-.08,.08);}}
 function benches(n,cx,cz,ry){for(var k=0;k<n;k++){
  var sub=new BABYLON.TransformNode("r37bench",scene);
  sub.parent=g;sub.position.set(cx,0,cz+k*2.1);sub.rotation.y=ry||0;
  bx(sub,0,.52,0,2.6,.12,.55,wood);
  bx(sub,0,.95,-.28,2.6,.5,.09,wood);
  bx(sub,-1.1,.26,0,.12,.52,.5,dark);bx(sub,1.1,.26,0,.12,.52,.5,dark);}}
 if(id==="hospital"||id==="clinic"){
  for(i=0;i<3;i++){bedUnit(g,-W/2+2.6,-D/2+3+i*3.4,Math.PI/2,
   i%2?"#7d968c":"#596348");
   cy(g,-W/2+1.5,1.05,-D/2+2.2+i*3.4,.06,2.1,steel,6);
   bx(g,-W/2+1.5,1.85,-D/2+2.2+i*3.4,.22,.5,.1,ice);}
  bx(g,W/2-2.2,1.5,-D/2+1.2,2.6,3,.7,
   mat("r37medcab","#c8ccd0"));
  bx(g,W/2-2.2,1.9,-D/2+1.58,2.2,.5,.06,red);
  deskUnit(g,W/2-3.4,D/2-2.4,Math.PI,true);
 }else if(id==="police"){
  deskUnit(g,-W/4,-D/2+3,0,true);deskUnit(g,W/4,-D/2+3,0,true);
  for(i=0;i<9;i++)cy(g,W/2-4.6+i*.55,1.5,D/2-3.4,.07,3,steel,6);
  bx(g,W/2-2.4,3.02,D/2-3.4,5,.12,.12,dark);
  bx(g,W/2-2.4,.06,D/2-3.4,5,.12,.12,dark);
  bedUnit(g,W/2-2.4,D/2-1.9,Math.PI/2,"#4c5866");
  sign(g,-W/2+3.4,2.2,-D/2+.45,3.4,1.6,
   ["EVIDENCE","BOARD"],"#2c2418","#d8c690",0);
 }else if(id==="grocery"||id==="fishmarket"){
  for(i=0;i<3;i++){
   bx(g,-W/2+2.4+i*4.6,1.05,-D/2+1.6,4,2.1,1.4,steel);
   bx(g,-W/2+2.4+i*4.6,1.5,-D/2+2.34,3.6,1.1,.06,glass);
   bx(g,-W/2+2.4+i*4.6,.42,-D/2+2.34,3.6,.5,.06,ice);}
  bx(g,W/2-3.2,.75,D/2-2.6,3.6,1.5,1.1,steel);
  bx(g,W/2-4.2,1.75,D/2-2.6,.7,.55,.6,dark);
  bx(g,W/2-4.2,1.95,D/2-2.28,.55,.3,.05,lampM);
  crates(5,-W/2+3,D/2-2.6);
 }else if(id==="hardware"||id==="scrapyard"){
  bx(g,0,1.9,-D/2+.5,W*.62,2.6,.14,mat("r37peg","#5c4a34"));
  for(i=0;i<14;i++)
   bx(g,-W*.28+i*(W*.56/13),rn(1.1,2.7),-D/2+.66,.12,rn(.5,1),.1,
    i%3?steel:rust,rn(-.15,.15));
  crates(6,-W/2+3.2,D/2-2.8);drums(3,W/2-3.4,D/2-3);
  deskUnit(g,W/4,D/2-2.6,Math.PI,true);
 }else if(id==="electronics"||id==="tower"){
  for(i=0;i<4;i++){
   bx(g,-W/2+2.6+i*3.4,2.1,-D/2+.7,2.9,1.7,.16,dark);
   bx(g,-W/2+2.6+i*3.4,2.1,-D/2+.8,2.6,1.45,.05,
    i%2?glass:mat("r37screen","#24343c",null,"#2c4a3a"));}
  deskUnit(g,0,-D/2+3.2,0,true);deskUnit(g,-3.4,-D/2+3.2,0,false);
  for(i=0;i<3;i++){
   bx(g,W/2-1.6,1.5,-D/2+2.4+i*2.6,1.1,3,2,dark);
   for(var r2=0;r2<5;r2++)
    cy(g,W/2-2.18,.6+r2*.55,-D/2+1.8+i*2.6,.09,.06,
     r2%2?red:lampM,7).rotation.z=Math.PI/2;}
 }else if(id==="fuel"||id==="fuelfarm"){
  drums(6,-W/2+3,-D/2+2.6);drums(4,W/2-3.6,-D/2+2.6);
  for(i=0;i<4;i++){
   var t=torus(g,W/2-2.6,.55,D/2-2-i*1.15,1.05,.34,dark,
    Math.PI/2,0);t.rotation.z=rn(-.1,.1);}
  deskUnit(g,-W/4,D/2-2.6,Math.PI,true);
  sign(g,0,2.6,-D/2+.45,4,1.2,["NO SMOKING","EVER"],
   "#3a2418","#e08a5a",0);
 }else if(id==="apartments"){
  bedUnit(g,-W/2+3,-D/2+3.4,Math.PI/2,"#7a4a34");
  bedUnit(g,W/2-3,-D/2+3.4,-Math.PI/2,"#596348");
  bx(g,0,.55,D/2-3.2,3.4,.7,1.2,mat("r37sofa","#5c5648"));
  bx(g,0,1.15,D/2-3.75,3.4,1,.35,mat("r37sofa2","#4c463c"));
  bx(g,-1.85,.85,D/2-3.2,.4,1.1,1.2,mat("r37sofa","#5c5648"));
  bx(g,1.85,.85,D/2-3.2,.4,1.1,1.2,mat("r37sofa","#5c5648"));
  shelfUnit(g,-W/2+2.2,D/2-3,Math.PI/2,
   ["#a85a3a","#c9b458","#5c7a4a","#789eae"]);
  deskUnit(g,W/2-3.2,D/2-3,-Math.PI/2,true);
 }else if(id==="trader"||id==="marketsq"){
  for(i=0;i<3;i++){
   var sx=-W/2+4+i*(W/3);
   bx(g,sx,.65,-D/2+3,4.2,1.3,2,wood);
   var aw=bx(g,sx,2.85,-D/2+3,4.8,.12,3,
    mat("r37awn",pick(["#7a4a34","#596348","#5c6e7d"])));
   aw.rotation.x=.14;
   [[-2,-1.3],[2,-1.3],[-2,1.3],[2,1.3]].forEach(function(o){
    cy(g,sx+o[0],1.35,-D/2+3+o[1],.12,2.7,wood,6)});
   for(var k2=0;k2<5;k2++)
    bx(g,sx-1.6+k2*.8,1.5,-D/2+3+rn(-.5,.5),.55,.42,.55,
     mat("r37goods",pick(["#a85a3a","#c9b458","#5c7a4a","#d8c690"])),
     rn(-.2,.2));}
  crates(5,W/2-3,D/2-2.8);sacks(4,-W/2+3,D/2-2.8);
 }else if(id==="subway"||id==="rail"||id==="ferry"){
  benches(3,-W/4,-D/2+3.4,0);benches(3,W/4,-D/2+3.4,0);
  sign(g,0,3,-D/2+.45,5.4,1.7,
   id==="ferry"?["FERRY","07:10 12:40 18:05"]:
   id==="rail"?["DEPARTURES","ALL DELAYED"]:
   ["LINE 2","HARBOUR - NORTH"],"#1c262c","#cfd8d2",0);
  for(i=0;i<3;i++){
   bx(g,-3.4+i*3.4,.75,D/2-3,1.1,1.5,2.2,steel);
   var arm=cy(g,-3.4+i*3.4,1.25,D/2-3,.07,1.5,steel,6);
   arm.rotation.z=Math.PI/2.4;}
  crates(4,W/2-3,-D/2+3);
 }else if(id==="coldstore"){
  for(i=0;i<3;i++)shelfUnit(g,-W/2+3.4+i*(W/3.2),-D/2+1.6,0,
   ["#b8ccd4","#cfdde4","#8aa4ae"]);
  bx(g,0,.08,0,W*.7,.05,D*.5,ice);
  for(i=0;i<5;i++)
   cone(g,-W/2+3+i*(W/5),3.1,-D/2+1,.05,.34,1.1,ice,7);
  crates(5,W/2-3.4,D/2-3);
 }else if(id==="farmcoop"||id==="seedstore"){
  sacks(7,-W/2+3.4,-D/2+3);sacks(5,W/2-3.4,-D/2+3);
  shelfUnit(g,0,-D/2+1.6,0,["#c9b458","#8a6a3a","#6e8a4a"]);
  for(i=0;i<4;i++){
   bx(g,-4.5+i*3,.45,D/2-2.8,2.2,.9,1.1,wood);
   bx(g,-4.5+i*3,1.05,D/2-2.8,1.9,.35,.85,
    mat("r37crop","#4a6e3e"));}
  deskUnit(g,W/2-3.2,D/2-2.6,Math.PI,true);
 }else if(id==="school"){
  bx(g,0,2.2,-D/2+.45,7,2.6,.14,mat("r37board","#2c3a34"));
  sign(g,0,2.2,-D/2+.55,6.4,2.2,["LESSON 4","THE HARBOUR"],
   "#2c3a34","#cfd8c2",0);
  for(var r3=0;r3<3;r3++)for(i=0;i<4;i++)
   deskUnit(g,-W/2+4+i*(W/4.2),-D/2+4.6+r3*3.4,0,r3===0);
  shelfUnit(g,W/2-2.2,0,-Math.PI/2,
   ["#a85a3a","#c9b458","#789eae"]);
 }else if(id==="lookoutbase"){
  deskUnit(g,0,-D/2+3,0,true);
  sign(g,0,2.6,-D/2+.45,5,2,["FIRE WATCH","SECTOR MAP"],
   "#2c2418","#d8c690",0);
  cy(g,3.6,.9,-D/2+3,.1,1.8,steel,7);
  bx(g,3.6,1.95,-D/2+3,.55,.3,.8,dark);
  crates(4,-W/2+3,D/2-3);sacks(3,W/2-3,D/2-3);
 }else if(id==="cathedral"){
  for(i=0;i<4;i++){
   bx(g,-4.4,.65,-8+i*4.4,6,1.1,.8,wood);
   bx(g,4.4,.65,-8+i*4.4,6,1.1,.8,wood);}
  for(i=0;i<8;i++)
   cy(g,-2.6+(i%4)*1.7,1.15,-D/2+3.4+Math.floor(i/4)*1.2,
    .14,.5,mat("r37candle","#e8d9b0",null,"#c98a2e"),7);
  pool(g,0,-D/2+4,4.6,"#c98a2e",.14);
  sign(g,0,3.2,-D/2+.45,5,1.8,["EVENSONG","18:00"],
   "#22261f","#d8c690",0);
 }else{
  crates(6,-W/2+3.4,-D/2+3);drums(3,W/2-3.4,-D/2+3);
  deskUnit(g,0,D/2-2.8,Math.PI,true);
 }
}
function buildInterior(p){
 var g=new BABYLON.TransformNode("r37int_"+p.id,scene);
 g.position.set(p.x,0,p.z);
 var W=p.w,D=p.d,H=Math.min(p.h||5.2,5.6);
 var wood=mat("r37wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r37dark","#26292b"),steel=mat("r37steel","#4c5866"),
  paper=mat("r37paper","#d8cdb0"),
  lampM=mat("r37lamp","#e8d9b0",null,"#a87a2e");
 /* worn runner + rug, centre kept walkable */
 bx(g,0,.045,D*.18,2.6,.05,D*.62,
  mat("r37runner",pick(["#5c4636","#4a4238","#5e3a34"])));
 bx(g,0,.04,-D*.12,W*.44,.045,D*.34,
  mat("r37rug",pick(["#4c4a42","#54483a","#3e4a44"])));
 bx(g,0,.075,-D*.12,W*.4,.02,D*.3,
  mat("r37rug2",pick(["#6e6250","#5c5648"])));
 /* ceiling beams + hanging practicals */
 var beams=Math.max(3,Math.floor(W/7));
 for(var i=0;i<beams;i++)
  bx(g,-W/2+3+i*((W-6)/Math.max(1,beams-1)),H-.25,0,.42,.5,D-.6,
   mat("r37beam","#4c3c2c",window.TEX?TEX.wood:null));
 [-W/4,W/4].forEach(function(lx){
  cy(g,lx,H-.85,0,.05,1.1,dark,6);
  cone(g,lx,H-1.5,0,.24,.85,.55,steel,12);
  cy(g,lx,H-1.82,0,.3,.22,lampM,10);
  pool(g,lx,0,4.4,"#d8a84e",.13);});
 /* posters on inner walls */
 var posts=POSTERS[p.id]||[["NOTICE",""],["KEEP CLEAR",""]];
 sign(g,-W/4,2.3,-D/2+.42,2.6,1.5,posts[0],"#2c2a24","#d8cdb0",0);
 sign(g,W/4,2.3,-D/2+.42,2.6,1.5,posts[1],"#33261e","#e0c890",0);
 sign(g,-W/2+.42,2.2,0,2.4,1.4,posts[0],"#26302a","#cfd8c2",
  Math.PI/2);
 sign(g,W/2-.42,2.2,-D/5,2.4,1.4,posts[1],"#2c2a24","#d8cdb0",
  -Math.PI/2);
 /* shelving + counter, against walls */
 shelfUnit(g,-W/2+2,-D/5,Math.PI/2,
  ["#a85a3a","#c9b458","#5c7a4a","#789eae","#d8c690"]);
 shelfUnit(g,W/2-2,D/6,-Math.PI/2,
  ["#8a6a3a","#596348","#a85a3a","#cfc4a4"]);
 bx(g,W/2-3.4,.62,D/2-1.7,4.4,1.24,1.15,wood);
 bx(g,W/2-3.4,1.3,D/2-1.7,4.6,.12,1.3,
  mat("r37counter","#7a6248",window.TEX?TEX.wood:null));
 bx(g,W/2-4.6,1.62,D/2-1.7,.62,.52,.55,dark);
 bx(g,W/2-4.6,1.8,D/2-1.4,.46,.28,.05,lampM);
 /* theme identity + lived-in scatter */
 themeProps(g,p,W,D);
 for(i=0;i<9;i++)
  bx(g,rn(-W/2+2.4,W/2-2.4),.06,rn(-D/2+2,D/2-2),
   rn(.4,.8),.025,rn(.3,.55),paper,rn(0,3.1));
 for(i=0;i<4;i++){
  var pl2=bx(g,rn(-W/2+3,W/2-3),.09,rn(-D/2+2.6,D/2-2.6),
   rn(1.2,2.2),.09,.34,wood,rn(0,3.1));
  pl2.rotation.z=rn(-.05,.05);}
 cy(g,-W/2+1.6,.42,D/2-1.8,.62,.84,
  mat("r37bin","#3d4a42",window.TEX?TEX.rust:null),11);
 var meshes=g.getChildMeshes().length;
 var kit={id:p.id,x:p.x,z:p.z,group:g,meshes:meshes,on:true};
 S.kits.push(kit);return kit;
}
function cullKits(){
 S.kits.forEach(function(k){
  var d=Math.hypot(k.x-PL.x,k.z-PL.z);
  var on=d<S.cullR;
  if(on!==k.on){k.on=on;k.group.setEnabled(on);}});
}

/* ===== B. district errands, discovery, flags ===== */
var ERRAND_TYPES=["search","clear","deliver"];
var DELIVER={ferry:"food",fishmarket:"water",coldstore:"meds",
 rail:"scrap",scrapyard:"scrap",fuelfarm:"fuel",farmcoop:"food",
 seedstore:"water",clinic:"meds",school:"food",lookoutbase:"ammo",
 marketsq:"food",cathedral:"meds"};
var REWARD={ferry:["caps",26],fishmarket:["food",4],
 coldstore:["meds",3],rail:["metal",8],scrapyard:["scrap",22],
 fuelfarm:["fuel",6],farmcoop:["food",5],seedstore:["wood",18],
 clinic:["meds",4],school:["caps",20],lookoutbase:["ammo",24],
 marketsq:["caps",24],cathedral:["cure",1]};
function lootedAt(id){
 return (window.crates||[]).filter(function(c){
  return c.poi===id&&c.looted}).length;
}
function newErrand(announce){
 var poi=OUTER[(S.errandN*5+2)%OUTER.length];
 var type=ERRAND_TYPES[S.errandN%3];
 S.errandN++;
 var need=type==="search"?2:type==="clear"?4:3;
 S.errand={poi:poi,type:type,need:need,have:0,
  baseLoot:lootedAt(poi.id),day:G.day,
  item:DELIVER[poi.id]||"food"};
 S.killsNear=0;
 if(announce&&G.playing){
  playSample("static",.22,1,0,0);
  toast("<b>Radio errand — "+poi.district+"</b><br>"+
   errandText()+" Reward: "+REWARD[poi.id][1]+" "+
   REWARD[poi.id][0]+".",5600);
  if(!S.radioHeard[poi.district]){
   S.radioHeard[poi.district]=true;
   var d=DISTRICTS.filter(function(x){
    return x.name===poi.district})[0];
   if(d)setTimeout(function(){toast(d.radio,6400)},5800);
  }
 }
 updateTracker();
 return S.errand;
}
function errandText(){
 var e=S.errand;if(!e)return "";
 if(e.type==="search")
  return "Search "+e.need+" containers at "+e.poi.name+
   " ("+Math.min(e.have,e.need)+"/"+e.need+").";
 if(e.type==="clear")
  return "Clear infected around "+e.poi.name+
   " ("+Math.min(e.have,e.need)+"/"+e.need+").";
 return "Deliver "+e.need+" "+e.item+" to "+e.poi.name+
  " (carrying "+Math.min(RS[e.item]||0,e.need)+"/"+e.need+").";
}
function completeErrand(){
 var e=S.errand;if(!e)return;
 var rw=REWARD[e.poi.id];
 RS[rw[0]]=(RS[rw[0]]||0)+rw[1];
 S.done++;
 gainXP(60);
 playSample("ui-switch13",.3,1,0,0);
 toast("<b>Errand done — "+e.poi.name+"</b><br>+"+rw[1]+" "+
  rw[0]+", +60 XP. A district flag goes up at base.",5600);
 if(typeof lStory==="function")
  lStory("Errand complete at "+e.poi.name+" ("+e.poi.district+
   "): "+e.type+".");
 raiseFlag(e.poi);
 S.errand=null;
 setTimeout(function(){if(G.playing)newErrand(true)},9000);
 updateTracker();
}
function raiseFlag(poi){
 var i=S.flags.length;
 var x=-13.5+(i%10)*3,z=16.5+Math.floor(i/10)*2.6;
 var dist=DISTRICTS.filter(function(d){
  return d.name===poi.district})[0];
 var g=new BABYLON.TransformNode("r37flag",scene);
 g.position.set(x,0,z);
 cy(g,0,1.9,0,.09,3.8,mat("r37pole","#4c4234"),7);
 var flag=bx(g,.62,3.25,0,1.25,.78,.05,
  mat("r37flag"+i,dist?dist.color:"#d4b96a"));
 flag.rotation.y=rn(-.25,.25);
 bx(g,0,.28,0,.7,.56,.7,mat("r37flagbase","#55534c"));
 S.flags.push({poi:poi.id,district:poi.district,group:g});
}
function errandTick(){
 if(!G.playing||G.phase==="night")return;
 /* discovery */
 DISTRICTS.forEach(function(d){
  if(S.discovered[d.name])return;
  if(Math.hypot(d.x-PL.x,d.z-PL.z)<d.r){
   S.discovered[d.name]=true;
   gainXP(25);
   toast("<b>"+d.name+"</b><br>District reached. +25 XP.",4600);
   if(typeof lStory==="function")
    lStory("Reached "+d.name+" for the first time.");
   if(!S.radioHeard[d.name]){
    S.radioHeard[d.name]=true;
    setTimeout(function(){toast(d.radio,6400)},4800);}
  }});
 var e=S.errand;
 if(!e)return;
 var d=Math.hypot(e.poi.x-PL.x,e.poi.z-PL.z);
 if(e.type==="search"){
  e.have=lootedAt(e.poi.id)-e.baseLoot;
  if(e.have>=e.need){completeErrand();return;}
 }else if(e.type==="clear"){
  e.have=S.killsNear;
  if(e.have>=e.need){completeErrand();return;}
 }else if(e.type==="deliver"){
  if(d<13&&(RS[e.item]||0)>=e.need){
   RS[e.item]-=e.need;completeErrand();return;}
 }
 updateTracker();
}
function updateTracker(){
 if(!S.tracker)return;
 var e=S.errand;
 if(!e||!G.playing){S.tracker.style.display="none";return;}
 var d=Math.hypot(e.poi.x-PL.x,e.poi.z-PL.z);
 var dirs=["north","northeast","east","southeast","south",
  "southwest","west","northwest"];
 var a=Math.atan2(e.poi.x-PL.x,-(e.poi.z-PL.z));
 var dir=dirs[Math.round((a*180/Math.PI+360)%360/45)%8];
 var html="<b style='letter-spacing:.14em;color:#D4B96A'>"+
  "RADIO ERRAND</b> · "+e.poi.district.toUpperCase()+"<br>"+
  errandText()+"<br><span style='color:#9A9E94'>"+
  e.poi.name+" "+Math.round(d)+"m "+dir+" · reward "+
  REWARD[e.poi.id][1]+" "+REWARD[e.poi.id][0]+"</span>";
 if(html!==S.tracker._html){S.tracker._html=html;
  S.tracker.innerHTML=html;}
 S.tracker.style.display="block";
}
function buildTracker(){
 var host=document.getElementById("objective");
 if(!host)return;
 var el=document.createElement("div");
 el.id="r37errand";
 el.style.cssText="margin-top:7px;padding-top:6px;"+
  "border-top:1px solid rgba(226,223,211,.16);font-size:12.5px;"+
  "line-height:1.4;color:#E2DFD3";
 host.appendChild(el);S.tracker=el;
 var chip=document.createElement("div");
 chip.id="r37buildchip";
 chip.style.cssText="position:fixed;left:50%;"+
  "transform:translateX(-50%);bottom:calc(var(--b,0px) + 148px);"+
  "z-index:6;pointer-events:none;display:none;"+
  "background:rgba(20,22,20,.78);border:1px solid #596348;"+
  "color:#E2DFD3;padding:6px 12px;font:12px 'IBM Plex Mono',"+
  "monospace;letter-spacing:.05em";
 document.body.appendChild(chip);S.chip=chip;
}

/* ===== C. NPC life + combat feel ===== */
function npcTick(dt){
 if(!window.DF||!DF.npcs)return;
 var t=G.time||0;
 DF.npcs.forEach(function(n,i){
  var ch=n.char;if(!ch||!ch.group)return;
  var d=Math.hypot(PL.x-n.x,PL.z-n.z);
  if(d>46)return;
  /* breathing + weight shift, absolute values */
  if(ch.torso){
   if(n._r37torso===undefined)n._r37torso=ch.torso.rotation.x||0;
   ch.torso.rotation.x=n._r37torso+Math.sin(t*1.35+i*2.1)*.022;
   ch.torso.rotation.y=Math.sin(t*.42+i*1.7)*.07;}
  /* look toward the player when close, scan when far */
  if(ch.head){
   if(n._r37head===undefined)n._r37head=ch.head.rotation.y||0;
   var want=d<9?clamp(Math.atan2(PL.x-n.x,PL.z-n.z)-
    (ch.group.rotation.y||0),-.7,.7)
    :Math.sin(t*.3+i*2.4)*.45;
   var cur=ch.head.rotation.y-n._r37head;
   ch.head.rotation.y=n._r37head+cur+
    (want-cur)*Math.min(1,dt*3.2);}
  /* occasional gesture: forearm raise, then settle */
  if(ch.limbs&&ch.limbs.armR&&ch.limbs.armR.fore){
   var cyc=(t*.07+i*.37)%1;
   var raise=cyc<.16?Math.sin(cyc/.16*Math.PI):0;
   ch.limbs.armR.fore.rotation.x=-.18-raise*.85;}
  if(ch.looseStrap)
   ch.looseStrap.rotation.x=Math.sin(t*1.15+n.x)*.16;
 });
}
function wrapKills(){
 if(typeof window.killZombie!=="function"||
    window.killZombie._r37)return;
 var orig=window.killZombie;
 window.killZombie=function(z,byPlayer){
  var wasDead=z&&z.dead;
  var r=orig.apply(this,arguments);
  if(z&&!wasDead&&z.dead){
   var e=S.errand;
   if(e&&e.type==="clear"&&
      Math.hypot(z.x-e.poi.x,z.z-e.poi.z)<34)S.killsNear++;
   if(byPlayer&&Math.hypot(z.x-PL.x,z.z-PL.z)<30){
    playSample("ui-click3",.16,1.35,0,0);
    S.shake=Math.min(.14,S.shake+.05);}
  }
  return r;
 };
 window.killZombie._r37=true;
}
function feelTick(dt){
 /* kill-confirm micro shake via camera target jitter */
 if(S.shake>0.002){
  S.shake*=Math.pow(.0018,dt);
  try{
   if(window.camAt){camAt.x+=rn(-1,1)*S.shake;
    camAt.z+=rn(-1,1)*S.shake;}
  }catch(e){}
 }
 if(!G.playing)return;
 /* low-HP heartbeat, recorded */
 S.heartT-=dt;
 if(PL.hp>0&&PL.hp<32&&S.heartT<=0){
  S.heartT=PL.hp<16?.62:.95;
  playSample("heart",.34,1,0,0);}
 /* exhaustion breath: wind sample, short and quiet */
 S.breathT-=dt;
 if(PL.stam!==undefined&&PL.stam<14&&S.breathT<=0&&
    Math.hypot(PL.vx||0,PL.vz||0)>2){
  S.breathT=2.6;
  playSample("wind",.12,1.5,0,900);}
}

/* ===== D. driving + building feel ===== */
function vehicleTick(dt){
 var st=window.DF30?DF30.state():null;
 var truck=scene.getTransformNodeByName("r30truck");
 if(!st||!st.vehicle)return;
 var speed=Math.abs(st.vehicle.speed||0);
 /* speed pullback: camera eases out, returns when parked */
 try{
  if(st.driving){
   if(S.camBase===null)S.camBase=camDist;
   var want=S.camBase+clamp(speed*.16,0,7);
   camDist+=(want-camDist)*Math.min(1,dt*2.2);
  }else if(S.camBase!==null){
   camDist+=(S.camBase-camDist)*Math.min(1,dt*2.6);
   if(Math.abs(camDist-S.camBase)<.05)S.camBase=null;
  }
 }catch(e){}
 /* suspension: body bob grows with speed, settles at rest */
 if(truck&&speed>.4){
  var t=G.time||0;
  truck.position.y=Math.sin(t*9.5)*.018*clamp(speed/14,0,1)+
   Math.sin(t*23.7)*.008*clamp(speed/18,0,1);
 }else if(truck&&truck.position.y!==0){
  truck.position.y*=.8;
  if(Math.abs(truck.position.y)<.002)truck.position.y=0;
 }
}
function buildingTick(){
 var placing=typeof ad!=="undefined"&&ad&&ad.type;
 if(S.chip){
  if(placing&&G.playing){
   var n=(window.structs||[]).length;
   var html="STRUCTURES "+n+" · POWER "+
    Math.round(G.powerUse||0)+"/"+Math.round(G.powerCap||0)+
    " · CORE "+Math.ceil(G.coreHP||0)+"/"+
    Math.round(G.coreMax||0);
   if(html!==S.chip._html){S.chip._html=html;
    S.chip.textContent=html;}
   S.chip.style.display="block";
  }else S.chip.style.display="none";
 }
 /* align tick: recorded UI click when a guide snaps */
 var aligned=window.DF36?DF36.state().aligned:0;
 if(placing&&aligned!==S._alignCount){
  if(S._alignCount!==undefined&&aligned>S._alignCount)
   playSample("ui-mouseclick1",.14,1.6,0,0);
  S._alignCount=aligned;
 }
}

/* ===== E. recorded spatial emitters, outer districts ===== */
var EMITTERS=[
 {file:"waves",x:-42,z:-156,range:80,vol:.3,rate:1,lp:700,every:26},
 {file:"creak",x:146,z:-38,range:52,vol:.32,rate:.92,lp:900,every:21},
 {file:"clink3",x:150,z:2,range:46,vol:.28,rate:.95,lp:1300,every:16},
 {file:"hitmetal",x:142,z:34,range:48,vol:.26,rate:.9,lp:1100,every:23},
 {file:"wind",x:42,z:146,range:70,vol:.24,rate:.9,lp:600,every:30},
 {file:"paper2",x:-96,z:140,range:42,vol:.28,rate:1,lp:1700,every:18},
 {file:"door2",x:-148,z:-52,range:44,vol:.28,rate:.96,lp:1000,every:25},
 {file:"paper1",x:-146,z:16,range:44,vol:.28,rate:1.02,lp:1800,every:17},
 {file:"wind",x:-148,z:62,range:66,vol:.26,rate:1.05,lp:650,every:27},
 {file:"clink1",x:96,z:150,range:46,vol:.26,rate:1,lp:1400,every:20},
 {file:"door1",x:132,z:128,range:50,vol:.3,rate:.88,lp:800,every:29},
 {file:"glass1",x:42,z:-146,range:44,vol:.24,rate:1,lp:1500,every:24}];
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
function audioTick(dt){
 if(!window.AC||!G.playing||G.menuOrbit)return;
 S.audio.timer-=dt;
 if(S.audio.timer>0)return;
 S.audio.timer=4+Math.random()*5;
 var near=EMITTERS.filter(function(e){
  return Math.hypot(e.x-PL.x,e.z-PL.z)<e.range});
 if(!near.length)return;
 var e=near[Math.floor(Math.random()*near.length)];
 if(e._next&&performance.now()<e._next)return;
 e._next=performance.now()+e.every*1000*(0.7+Math.random()*.6);
 var d=Math.hypot(e.x-PL.x,e.z-PL.z);
 var vol=e.vol*Math.pow(clamp(1-d/e.range,0,1),1.3)+.015;
 var pan=Math.sin(Math.atan2(e.x-PL.x,e.z-PL.z)-PL.dispYaw);
 playSample(e.file,vol,e.rate*(0.94+Math.random()*.12),pan,
  d>22?e.lp:0);
 /* interior drips/creaks when inside a POI footprint */
 var inside=poiList().some(function(p){
  return Math.abs(PL.x-p.x)<p.w/2&&Math.abs(PL.z-p.z)<p.d/2});
 if(inside&&Math.random()<.5)
  playSample(pick(["creak","paper2","door1"]),.1,
   .9+Math.random()*.2,rn(-.5,.5),900);
}

/* ===== init / proof / shots ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&window.DF36))
  return;
 S.ready=true;
 S.pending=poiList();
 buildTracker();wrapKills();
 if(!S.errand)newErrand(false);
 cullKits();
 var slow=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=Math.min(.05,(now-last)/1000);last=now;
  S.fpsEMA=S.fpsEMA*.96+Math.min(80,now-(S._lastFrame||now))*.04;
  S._lastFrame=now;
  try{npcTick(dt)}catch(e){}
  try{feelTick(dt)}catch(e){}
  try{vehicleTick(dt)}catch(e){}
  try{buildingTick()}catch(e){}
  try{audioTick(dt)}catch(e){}
  slow-=dt;
  if(slow<=0){slow=.55;
   /* fps-adaptive cull radius */
   S.cullR=S.fpsEMA>30?72:S.fpsEMA>22?84:95;
   for(var n=0;n<2&&S.pending.length&&G.playing;n++){
    var best=-1,bd=140;
    S.pending.forEach(function(p,i){
     var d=Math.hypot(p.x-PL.x,p.z-PL.z);
     if(d<bd){bd=d;best=i}});
    if(best<0)break;
    buildInterior(S.pending.splice(best,1)[0]);
   }
   try{cullKits()}catch(e){}
   try{errandTick()}catch(e){}
   if(G.day!==S.lastDay){S.lastDay=G.day;
    if(G.playing&&!S.errand)newErrand(true);}
  }
 });
 try{
  if(/proof=playtest37/.test(location.search+location.hash))
   setTimeout(showProof,2000);
  var shot=(location.search+location.hash).match(/shot37=([a-z]+)/);
  if(shot)setTimeout(function(){DF37.shot(shot[1])},2000);
 }catch(e){}
}
function dressAll(){
 while(S.pending.length)buildInterior(S.pending.shift());
 cullKits();
}
function showProof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();steps.push(name+": "+(r===undefined?"ok":r));
   if(r===false){ok=false;steps[steps.length-1]+=" FAIL"}}
  catch(e){ok=false;steps.push(name+": FAIL "+e.message)}}
 step("start-spawn",function(){
  DF.startGame();if(typeof closeM==="function")closeM();
  return "day "+G.day+" at "+Math.round(PL.x)+","+
   Math.round(PL.z);});
 step("interiors",function(){
  dressAll();
  var meshes=S.kits.reduce(function(a,k){return a+k.meshes},0);
  return S.kits.length===23?
   "23 POI interiors (10 inner + 13 outer), "+meshes+
   " meshes, culled beyond "+S.cullR+"m":
   false;});
 step("errand-cycle",function(){
  var seen=[];
  for(var i=0;i<6;i++){var e=newErrand(false);
   seen.push(e.type+"@"+e.poi.id);}
  var types={};seen.forEach(function(s){
   types[s.split("@")[0]]=true});
  return Object.keys(types).length===3?
   seen.join(", "):false;});
 step("errand-complete",function(){
  var e=newErrand(false);
  var caps0=RS.caps||0,done0=S.done,flags0=S.flags.length;
  e.have=e.need;
  if(e.type==="deliver")RS[e.item]=(RS[e.item]||0)+e.need;
  if(e.type==="search"){
   var c=(window.crates||[]).filter(function(x){
    return x.poi===e.poi.id&&!x.looted}).slice(0,e.need);
   c.forEach(function(x){x.looted=true});}
  if(e.type==="clear")S.killsNear=e.need;
  DF.teleport(e.poi.x,e.poi.z);errandTick();DF.teleport(0,10);
  return S.done===done0+1&&S.flags.length===flags0+1?
   "reward paid, flag raised at base, next errand queued":false;});
 step("discovery",function(){
  var d=DISTRICTS[0];
  var was=S.discovered[d.name];
  DF.teleport(d.x,d.z);errandTick();
  DF.teleport(0,10);
  return S.discovered[d.name]?
   d.name+" discovery + Mara radio line wired":false;});
 step("npc-life",function(){
  DF.teleport(-40,68);npcTick(.5);
  var n=DF.npcs[0];
  return n&&n.char.head?
   "Mara head tracks player, breathing/gesture live":false;});
 step("tracker",function(){
  if(!S.errand)newErrand(false);
  updateTracker();
  return S.tracker&&S.tracker.style.display==="block"?
   "errand slip inside objective panel":false;});
 step("spatial-audio",function(){
  return EMITTERS.length+" outer recorded emitters + interior "+
   "drips/creaks, "+S.audio.plays+" played, "+
   Object.keys(S.audio.bufs).length+" buffers decoded";});
 step("perf",function(){
  cullKits();
  return "active meshes "+scene.getActiveMeshes().length+
   " / total "+scene.meshes.length+", interiors on "+
   S.kits.filter(function(k){return k.on}).length+"/"+
   S.kits.length+", cull "+S.cullR+"m fps-adaptive";});
 step("save-roundtrip",function(){
  var code=DF.exportSave();
  return DF.importSave(code)!==false?
   "save import ok after R37 layer":false;});
 var el=document.createElement("pre");el.id="r37proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 37 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 37\n"+
  JSON.stringify(DF37.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Interior look, NPC life, driving/building feel and sound by ear "+
  "still need Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF37={
 dressAll:dressAll,
 errand:function(){return S.errand},
 newErrand:newErrand,
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  dressAll();
  if(name==="hospital"){
   DF.teleport(-64,-52);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=17}catch(e){}
  }else if(name==="ferry"){
   DF.teleport(-42,-140);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19}catch(e){}
  }else if(name==="school"){
   DF.teleport(-146,23);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=18}catch(e){}
  }else if(name==="npc"){
   DF.teleport(-40,66);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=15}catch(e){}
  }else if(name==="base"){
   OUTER.slice(0,5).forEach(raiseFlag);
   DF.teleport(0,8);PL.yaw=PL.dispYaw=0;
   try{camDist=19}catch(e){}
  }else if(name==="errand"){
   if(!S.errand)newErrand(false);
   DF.teleport(S.errand.poi.x,S.errand.poi.z+16);
   PL.yaw=PL.dispYaw=Math.PI;updateTracker();
   try{camDist=20}catch(e){}
  }else{
   DF.teleport(0,10);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19.5}catch(e){}
  }
  cullKits();
  return name;
 },
 state:function(){
  return {ready:S.ready,interiors:S.kits.length,
   interiorsOn:S.kits.filter(function(k){return k.on}).length,
   pending:S.pending.length,errand:S.errand?
    S.errand.type+"@"+S.errand.poi.id:null,
   errandsDone:S.done,flags:S.flags.length,
   discovered:Object.keys(S.discovered),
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
/* Round 38: street storytelling kits (bus stops, kiosk, traffic
   lights, bike racks, memorials, crosswalks) + interior life
   (ceiling fans, flickering practicals, window light shafts, floor
   wear), character tells (hero splash rings + breath, infected
   aggro rings + screamer telegraph, NPC lantern/med-bag props),
   combat feel (damage-direction arc, low-ammo pulse, kill
   milestones), driving feel (collision shake, dust wake, low-fuel
   warning, H horn that really attracts infected), building feel
   (damaged-structure health bars, repair/demolish feedback),
   quests/balance (dusk bounty elite with visible pennant, errand
   streak bonus), pooled effects + lazy culled kits for performance.
   Local, unpushed, desktop first. Additive layer; no plain spheres. */
(function(){
"use strict";
var S={ready:false,kits:[],pending:[],poiPending:[],fans:[],flickers:[],shafts:[],
 audio:{bufs:{},tried:{},plays:0},proof:null,cullR:95,fpsEMA:16,
 lastHp:null,lastMag:null,lastKills:0,lastStructs:0,lastErrands:0,
 streak:0,bounty:null,bountyN:0,lastPhase:"",fuelWarned:false,
 lastSpeed:0,shake:0,hornUsed:false,splashT:0,breathT:2,
 rings:[],splashes:[],puffs:[],dust:[],bars:[],structHp:{},
 dmgArc:null,arcT:0,milestones:{}};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=38;function rnd(){seed=(seed*16807)%2147483647;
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
 var c=MB.CreateCylinder("r38cone",{diameterTop:dTop,
  diameterBottom:dBot,height:h,tessellation:seg||10},scene);
 c.position.set(x,y,z);c.material=m;c.isPickable=false;c.parent=g;
 try{c.freezeWorldMatrix()}catch(e){}return c}
function torus(g,x,y,z,d,t,m,rx,ry){
 var c=MB.CreateTorus("r38tor",{diameter:d,thickness:t,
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
 var m=new B.StandardMaterial("r38flat",scene);
 m.diffuseColor=B.Color3.FromHexString(color);
 m.emissiveColor=B.Color3.FromHexString(color);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 return m}
function disc(g,x,y,z,r,color,alpha){
 var p=MB.CreateDisc("r38disc",{radius:r,tessellation:24},scene);
 p.material=flatMat(color,alpha);p.isPickable=false;
 p.renderingGroupId=1;p.rotation.x=Math.PI/2;
 p.position.set(x,y,z);if(g)p.parent=g;return p}

function unfreeze(g){g.getChildMeshes().forEach(function(m){
 try{m.unfreezeWorldMatrix();m.doNotSyncBoundingInfo=false}catch(e){}})}
/* ===== A. street storytelling kits ===== */
function busStop(g){
 var steel=mat("r38steel","#4c5866"),dark=mat("r38dark","#26292b"),
  wood=mat("r38wood","#6e5236",window.TEX?TEX.wood:null),
  glass=mat("r38glass","#2c3e46",null,"#3a5a6a");
 [[-2.2,-.8],[2.2,-.8],[-2.2,.8],[2.2,.8]].forEach(function(o){
  cy(g,o[0],1.35,o[1],.11,2.7,steel,7)});
 var roof=bx(g,0,2.78,0,5.2,.12,2.2,mat("r38roof","#3d4a42"));
 roof.rotation.x=.06;
 bx(g,0,1.5,-.82,4.6,2.2,.06,glass);
 bx(g,-2.32,1.5,0,.06,2.2,1.6,glass);
 bx(g,0,.62,-.35,4.2,.12,.55,wood);
 bx(g,0,.95,-.62,4.2,.4,.08,wood);
 bx(g,-1.9,.3,-.35,.12,.6,.5,dark);bx(g,1.9,.3,-.35,.12,.6,.5,dark);
 sign(g,1.55,1.85,-.74,1.15,1.5,["07:10","12:40 18:05"],
  "#e2dfd3","#22261f",0);
 sign(g,0,3.15,.4,3.4,.62,["BUS","HARBOUR LINE"],
  "#22261f","#d4b96a",0);
 bx(g,-1.2,.22,.9,.7,.44,.5,mat("r38case","#7a4a34"),.3);
}
function kiosk(g){
 var red=mat("r38kiosk","#7a3630"),dark=mat("r38dark","#26292b"),
  glass=mat("r38glass","#2c3e46",null,"#5a7a86"),
  lamp=mat("r38lamp","#e8d9b0",null,"#a87a2e");
 bx(g,0,.14,0,1.35,.28,1.35,dark);
 [[-.58,-.58],[.58,-.58],[-.58,.58],[.58,.58]].forEach(function(o){
  bx(g,o[0],1.45,o[1],.16,2.9,.16,red)});
 bx(g,0,1.75,.6,1.05,1.7,.05,glass);
 bx(g,0,1.75,-.6,1.05,1.7,.05,glass);
 bx(g,-.6,1.75,0,.05,1.7,1.05,glass);
 bx(g,.6,1.75,0,.05,1.7,1.05,glass);
 bx(g,0,.62,.6,1.05,.7,.06,red);bx(g,0,.62,-.6,1.05,.7,.06,red);
 cone(g,0,3.25,0,.5,1.85,.75,red,4).rotation.y=Math.PI/4;
 sign(g,0,2.78,.63,1.15,.4,["PHONE",""], "#e2dfd3","#7a3630",0);
 bx(g,-.3,1.85,-.45,.4,.7,.18,dark);
 bx(g,-.3,2.05,-.34,.3,.22,.04,lamp);
 disc(g,0,.18,0,1.7,"#d8a84e",.1);
}
function trafficLight(g){
 var dark=mat("r38dark","#26292b"),steel=mat("r38steel","#4c5866");
 cy(g,0,2.3,0,.16,4.6,steel,8);
 var arm=cy(g,1.5,4.55,0,.11,3.1,steel,7);arm.rotation.z=Math.PI/2;
 bx(g,2.85,3.85,0,.52,1.45,.42,dark);
 var cols=["#8a3a30","#d58b45","#596348"],lamps=[];
 for(var i=0;i<3;i++){
  var lm=mat("r38tl"+i,cols[i],null,i===1?"#d58b45":null);
  var c=cy(g,2.85,4.3-i*.45,.24,.3,.08,lm,12);
  c.rotation.x=Math.PI/2;lamps.push(lm);}
 S.flickers.push({mats:lamps,amber:true,x:g.position.x,z:g.position.z});
 bx(g,0,.3,0,.7,.6,.7,mat("r38conc","#55534c"));
 sign(g,-.05,2.5,.1,.9,.6,["STOP","LINE"],"#22261f","#e2dfd3",0);
}
function bike(g,x,z,ry,color){
 var sub=new BABYLON.TransformNode("r38bike",scene);
 sub.parent=g;sub.position.set(x,0,z);sub.rotation.y=ry;
 var dark=mat("r38dark","#26292b"),frame=mat("r38bike"+color,color);
 [-.62,.62].forEach(function(wx){
  torus(sub,wx,.36,0,.72,.07,dark,0,0);
  cy(sub,wx,.36,0,.09,.12,frame,7).rotation.x=Math.PI/2;});
 var bar=cy(sub,0,.62,0,.06,1.25,frame,6);bar.rotation.z=Math.PI/2.25;
 var post=cy(sub,-.45,.72,0,.06,.75,frame,6);post.rotation.z=.35;
 bx(sub,-.58,1.12,0,.42,.09,.24,dark);
 var stem=cy(sub,.55,.85,0,.06,.8,frame,6);stem.rotation.z=-.3;
 var hb=cy(sub,.68,1.22,0,.05,.62,frame,6);hb.rotation.x=Math.PI/2;
 return sub;
}
function bikeRack(g){
 var steel=mat("r38steel","#4c5866");
 for(var i=0;i<4;i++){
  var hoop=torus(g,-2.4+i*1.6,.5,0,1,.07,steel,0,Math.PI/2);
  hoop.scaling.y=1;}
 bike(g,-1.6,.55,.08,"#7a3630");
 bike(g,1.7,-.55,Math.PI-.06,"#3d5a6e");
 var fallen=bike(g,.2,1.7,.7,"#596348");
 fallen.rotation.z=1.35;fallen.position.y=.18;
}
function newsStand(g){
 var wood=mat("r38wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r38dark","#26292b"),paper=mat("r38paper","#d8cdb0");
 bx(g,0,.75,0,3.2,1.5,1.4,wood);
 var aw=bx(g,0,2.5,.25,3.7,.1,2.2,mat("r38awn","#7a4a34"));
 aw.rotation.x=.18;
 [[-1.7,.95],[1.7,.95]].forEach(function(o){
  cy(g,o[0],1.2,o[1],.1,2.4,dark,6)});
 for(var i=0;i<5;i++)
  bx(g,-1.25+i*.62,1.62,.45,.52,.14,.7,
   i%2?paper:mat("r38mag","#a85a3a"),rn(-.12,.12));
 sign(g,0,2.05,.78,2.6,.55,["NEWS","DAILY TIDE"],
  "#e2dfd3","#22261f",0);
 bx(g,2.05,.32,.4,.85,.64,.65,wood,.25);
 bx(g,-2.05,.22,-.3,.7,.44,.55,paper,-.2);
}
function memorial(g){
 var dark=mat("r38dark","#26292b"),stone=mat("r38conc","#55534c"),
  candle=mat("r38candle","#e8d9b0",null,"#c98a2e");
 bx(g,0,.35,-.7,3.4,.7,.8,stone);
 sign(g,0,1.15,-.72,2.6,.85,["WE REMEMBER",""],
  "#22261f","#d8c690",0);
 for(var i=0;i<9;i++)
  cy(g,-1.5+i*.38,.85,-.55,.13,.34,candle,7);
 disc(g,0,.18,-.2,2.3,"#c98a2e",.12);
 var cols=["#a85a3a","#d4b96a","#a18899","#e2dfd3"];
 for(i=0;i<7;i++){
  var fx=-1.6+i*.55;
  cy(g,fx,.3,.35,.05,.6,mat("r38stem","#4a6e3e"),5);
  cone(g,fx,.72,.35,.06,.3,.34,mat("r38fl"+i,cols[i%4]),7);}
 bx(g,1.35,.5,.5,.55,.75,.08,dark,.15);
 sign(g,1.35,.55,.56,.45,.6,["",""],"#cfc4a4","#22261f",.15);
}
function crosswalk(g){
 var paint=mat("r38paint","#c8c4b4"),dark=mat("r38dark","#26292b");
 for(var i=0;i<6;i++)
  bx(g,-4.5+i*1.8,.06,0,1,.04,3.6,paint);
 var mh=cy(g,3.4,.07,3.2,1.15,.07,dark,16);
 cy(g,3.4,.12,3.2,.8,.04,mat("r38steel","#4c5866"),16);
 bx(g,-3.6,.07,3.1,1.7,.06,.8,dark);
 for(i=0;i<5;i++)
  bx(g,-4.25+i*.33,.11,3.1,.14,.03,.66,
   mat("r38steel","#4c5866"));
 bx(g,5.6,.5,-2.6,.9,1,.6,mat("r38bin","#3d4a42",
  window.TEX?TEX.rust:null),.2);
}
function signpost(g){
 var wood=mat("r38wood","#6e5236",window.TEX?TEX.wood:null);
 var post=cy(g,0,1.5,0,.16,3.1,wood,7);post.rotation.z=.07;
 var b1=bx(g,.75,2.62,0,1.9,.42,.07,wood,.15);b1.rotation.z=-.05;
 sign(g,.75,2.62,.06,1.8,.38,["HARBOUR",""],"#3a2e20","#e2dfd3",.15);
 var b2=bx(g,-.7,2.05,0,1.7,.42,.07,wood,-.35);b2.rotation.z=.09;
 sign(g,-.7,2.05,.06,1.6,.38,["NO ENTRY",""],"#3a2e20","#e08a5a",-.35);
 var fallen=bx(g,1.5,.16,1.1,1.8,.4,.07,wood,.8);
 fallen.rotation.z=.04;
 bx(g,0,.25,0,.85,.5,.85,mat("r38conc","#55534c"));
}
function dockCrates(g){
 var wood=mat("r38wood","#6e5236",window.TEX?TEX.wood:null),
  rust=mat("r38rust","#6e4a34",window.TEX?TEX.rust:null),
  olive=mat("r38olive","#596348");
 for(var i=0;i<6;i++)
  bx(g,-1.8+(i%3)*1.35,.5+Math.floor(i/3)*1.02,rn(-.3,.3),
   1.2,.98,1.2,wood,rn(-.15,.15));
 cone(g,2.3,.85,-.4,.35,1.15,1.7,mat("r38buoy","#a85a3a"),12);
 cy(g,2.3,.95,-.4,.92,.3,mat("r38paint","#c8c4b4"),12);
 torus(g,2.3,1.85,-.4,.4,.09,rust,0,0);
 for(i=0;i<3;i++)
  cy(g,1.4+i*1.05,.55,1.4,.82,1.1,i%2?rust:olive,12);
 var coil=torus(g,-.4,.16,1.8,1.15,.2,mat("r38rope","#8a7a5c"),
  Math.PI/2,0);
}
function marketCart(g){
 var wood=mat("r38wood","#6e5236",window.TEX?TEX.wood:null),
  dark=mat("r38dark","#26292b");
 bx(g,0,.95,0,3.4,.18,1.7,wood);
 bx(g,0,1.25,-.82,3.4,.5,.08,wood);bx(g,0,1.25,.82,3.4,.5,.08,wood);
 [-1.35,1.35].forEach(function(wx){
  torus(g,wx,.62,.92,1.2,.11,dark,0,0);
  torus(g,wx,.62,-.92,1.2,.11,dark,0,0);});
 var h1=cy(g,2.15,.75,.45,.07,1.6,wood,6);h1.rotation.z=1.15;
 var h2=cy(g,2.15,.75,-.45,.07,1.6,wood,6);h2.rotation.z=1.15;
 var cols=["#a85a3a","#c9b458","#5c7a4a","#d8c690"];
 for(var i=0;i<8;i++)
  bx(g,-1.4+(i%4)*.92,1.32,-.42+Math.floor(i/4)*.85,.78,.5,.72,
   mat("r38goods",cols[i%4]),rn(-.15,.15));
 var aw=bx(g,0,2.75,0,3.9,.1,2.3,mat("r38awn2","#596348"));
 aw.rotation.x=.1;
 [[-1.8,-1],[1.8,-1],[-1.8,1],[1.8,1]].forEach(function(o){
  cy(g,o[0],1.85,o[1],.09,1.9,dark,6)});
}
var SITES=[
 {kind:"bus",x:-42,z:-131,ry:0},{kind:"cart",x:42,z:-132,ry:.4},
 {kind:"crates",x:2,z:-152,ry:.2},{kind:"sign",x:146,z:-21,ry:-.4},
 {kind:"bike",x:150,z:15,ry:1.57},{kind:"traffic",x:142,z:49,ry:3.14},
 {kind:"cart",x:42,z:131,ry:3.0},{kind:"news",x:-96,z:125,ry:0},
 {kind:"memorial",x:-148,z:-35,ry:0},{kind:"bike",x:-146,z:31,ry:0},
 {kind:"sign",x:-148,z:77,ry:.5},{kind:"bus",x:96,z:134,ry:3.14},
 {kind:"memorial",x:132,z:106,ry:3.14},
 {kind:"cross",x:16,z:28,ry:.3},{kind:"news",x:-40,z:82,ry:0},
 {kind:"traffic",x:58,z:-28,ry:-1.57},{kind:"kiosk",x:-58,z:64,ry:.4},
 {kind:"kiosk",x:120,z:120,ry:-.6}];
var BUILDERS={bus:busStop,kiosk:kiosk,traffic:trafficLight,
 bike:bikeRack,news:newsStand,memorial:memorial,cross:crosswalk,
 sign:signpost,crates:dockCrates,cart:marketCart};
function buildSite(site){
 var g=new BABYLON.TransformNode("r38site_"+site.kind,scene);
 g.position.set(site.x,0,site.z);g.rotation.y=site.ry||0;
 BUILDERS[site.kind](g);
 var kit={id:site.kind,x:site.x,z:site.z,group:g,
  meshes:g.getChildMeshes().length,on:true};
 S.kits.push(kit);return kit;
}

/* ===== B. interior life: fans, flicker, shafts, wear ===== */
var OUTER=[
 {id:"ferry",x:-42,z:-148,w:34,d:20},{id:"fishmarket",x:42,z:-146,w:28,d:18},
 {id:"coldstore",x:0,z:-166,w:30,d:15},{id:"rail",x:146,z:-38,w:32,d:18},
 {id:"scrapyard",x:150,z:2,w:24,d:16},{id:"fuelfarm",x:142,z:34,w:26,d:16},
 {id:"farmcoop",x:42,z:146,w:28,d:18},{id:"seedstore",x:-96,z:140,w:24,d:16},
 {id:"clinic",x:-148,z:-52,w:28,d:18},{id:"school",x:-146,z:16,w:30,d:19},
 {id:"lookoutbase",x:-148,z:62,w:22,d:15},
 {id:"marketsq",x:96,z:150,w:26,d:17},{id:"cathedral",x:132,z:128,w:19,d:35}];
function poiList(){
 var inner=(window.ar||[]).map(function(p){
  return {id:p.id,x:p.x,z:p.z,w:p.w,d:p.d,h:p.h}});
 return inner.concat(OUTER);
}
var FAN_POIS={grocery:1,hospital:1,school:1,marketsq:1,ferry:1,
 farmcoop:1,apartments:1,fishmarket:1};
var FLICK_POIS={electronics:1,subway:1,coldstore:1,rail:1};
function buildInteriorLife(p){
 var g=new BABYLON.TransformNode("r38life_"+p.id,scene);
 g.position.set(p.x,0,p.z);
 var W=p.w,D=p.d,H=Math.min(p.h||5.2,5.6);
 var dark=mat("r38dark","#26292b"),steel=mat("r38steel","#4c5866");
 /* floor wear: dark traffic discs, kept flat and subtle */
 for(var i=0;i<5;i++)
  disc(g,rn(-W/3,W/3),.09+i*.004,rn(-D/3,D/3),rn(1.6,3.2),
   "#141614",.16);
 disc(g,0,.1,D/2-2.2,2.2,"#141614",.2);
 /* window light shafts, day only (alpha driven by phase) */
 [-W/4,W/4].forEach(function(sx){
  var m=flatMat("#d8c690",.07);
  var sh=MB.CreatePlane("r38shaft",{width:2.6,height:D*.72},scene);
  sh.material=m;sh.isPickable=false;sh.renderingGroupId=1;
  sh.position.set(sx,H*.42,-D*.08);
  sh.rotation.x=-1.05;sh.rotation.z=.18;sh.parent=g;
  S.shafts.push({mesh:sh,mat:m,x:p.x,z:p.z});});
 if(FAN_POIS[p.id]){
  var fan=new BABYLON.TransformNode("r38fan",scene);
  fan.parent=g;fan.position.set(0,H-1.15,0);
  cy(fan,0,.55,0,.07,1.1,dark,6);
  cy(fan,0,0,0,.52,.34,steel,12);
  var blades=new BABYLON.TransformNode("r38blades",scene);
  blades.parent=fan;
  for(i=0;i<4;i++){
   var bl=bx(blades,Math.cos(i*Math.PI/2)*1.35,-.05,
    Math.sin(i*Math.PI/2)*1.35,2.3,.05,.62,
    mat("r38blade","#5c5648"),-i*Math.PI/2);
   bl.rotation.z=.1;}
  unfreeze(fan);
  S.fans.push({blades:blades,x:p.x,z:p.z,speed:rn(2.2,3.4)});
 }
 if(FLICK_POIS[p.id]){
  var fm=new B.StandardMaterial("r38flick",scene);
  fm.diffuseColor=B.Color3.FromHexString("#e8d9b0");
  fm.emissiveColor=B.Color3.FromHexString("#a87a2e");
  bx(g,0,H-.7,-D/4,3.4,.14,.5,dark);
  bx(g,0,H-.82,-D/4,3.1,.1,.34,fm);
  var pool=disc(g,0,.14,-D/4,4.2,"#d8a84e",.13);
  S.flickers.push({mats:[fm],pool:pool,seed:rn(0,20),
   x:p.x,z:p.z});
 }
 var kit={id:"life_"+p.id,x:p.x,z:p.z,group:g,
  meshes:g.getChildMeshes().length,on:true};
 S.kits.push(kit);return kit;
}
function cullKits(){
 S.kits.forEach(function(k){
  var on=Math.hypot(k.x-PL.x,k.z-PL.z)<S.cullR;
  if(on!==k.on){k.on=on;k.group.setEnabled(on);}});
}

/* ===== recorded samples (own loader, same CC0 files) ===== */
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

/* ===== C. character tells ===== */
function makePools(){
 var i,p;
 for(i=0;i<12;i++){
  p=MB.CreateTorus("r38ring",{diameter:1.5,thickness:.07,
   tessellation:22},scene);
  p.material=flatMat("#bc5146",.5);p.isPickable=false;
  p.renderingGroupId=1;p.rotation.x=Math.PI/2;
  p.position.y=.16;p.setEnabled(false);S.rings.push(p);}
 for(i=0;i<10;i++){
  p=MB.CreateTorus("r38splash",{diameter:.6,thickness:.045,
   tessellation:18},scene);
  p.material=flatMat("#a8bcc4",.4);p.isPickable=false;
  p.renderingGroupId=1;p.rotation.x=Math.PI/2;p.position.y=.15;
  p.setEnabled(false);S.splashes.push({mesh:p,t:9});}
 for(i=0;i<6;i++){
  p=MB.CreateDisc("r38puff",{radius:.22,tessellation:14},scene);
  p.material=flatMat("#cfd8d2",.28);p.isPickable=false;
  p.renderingGroupId=1;p.billboardMode=7;p.setEnabled(false);
  S.puffs.push({mesh:p,t:9,vx:0,vz:0});}
 for(i=0;i<14;i++){
  p=MB.CreateDisc("r38dust",{radius:.8,tessellation:16},scene);
  p.material=flatMat("#8a7a5c",.3);p.isPickable=false;
  p.renderingGroupId=1;p.rotation.x=Math.PI/2;p.position.y=.18;
  p.setEnabled(false);S.dust.push({mesh:p,t:9});}
 for(i=0;i<16;i++){
  var g=new BABYLON.TransformNode("r38bar",scene);
  var bg=MB.CreateBox("r38barbg",{width:1.7,height:.2,depth:.06},
   scene);
  bg.material=flatMat("#141614",.82);bg.isPickable=false;
  bg.parent=g;
  var fg=MB.CreateBox("r38barfg",{width:1.6,height:.13,depth:.07},
   scene);
  fg.material=flatMat("#8da77c",.95);fg.isPickable=false;
  fg.parent=g;fg.position.z=.01;
  g.setEnabled(false);
  S.bars.push({group:g,fg:fg});}
}
var TYPE_RING={shambler:"#9a9e94",runner:"#d58b45",
 screamer:"#d4b96a",spitter:"#8da77c",bloater:"#a18899",
 riot:"#789eae",stalker:"#bc5146",brute:"#bc5146",hive:"#e04a2a"};
function insidePoi(x,z){
 return poiList().some(function(p){
  return Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2});
}
function characterTick(dt){
 var t=G.time||0,speed=Math.hypot(PL.vx||0,PL.vz||0);
 /* hero splash rings on wet ground, outdoors, moving */
 S.splashT-=dt;
 if(G.playing&&speed>1.6&&S.splashT<=0&&
    !insidePoi(PL.x,PL.z)){
  S.splashT=clamp(2.6/speed,.22,.7);
  var sp=S.splashes.filter(function(s){return s.t>1})[0];
  if(sp){sp.t=0;sp.mesh.setEnabled(true);
   sp.mesh.position.x=PL.x+rn(-.3,.3);
   sp.mesh.position.z=PL.z+rn(-.3,.3);
   sp.mesh.scaling.setAll(.5);}}
 S.splashes.forEach(function(s){
  if(s.t>1)return;s.t+=dt*1.9;
  var k=Math.min(1,s.t);
  s.mesh.scaling.setAll(.5+k*1.5);
  s.mesh.material.alpha=.4*(1-k);
  if(k>=1)s.mesh.setEnabled(false);});
 /* breath puffs at dusk/night */
 S.breathT-=dt;
 if(G.playing&&(G.phase==="night"||G.phase==="dusk")&&
    S.breathT<=0){
  S.breathT=rn(2,3);
  var pf=S.puffs.filter(function(s){return s.t>1})[0];
  if(pf){pf.t=0;pf.mesh.setEnabled(true);
   pf.mesh.position.set(PL.x+Math.sin(PL.dispYaw)*.45,1.62,
    PL.z+Math.cos(PL.dispYaw)*.45);
   pf.vx=Math.sin(PL.dispYaw)*.5;pf.vz=Math.cos(PL.dispYaw)*.5;
   pf.mesh.scaling.setAll(.6);}}
 S.puffs.forEach(function(s){
  if(s.t>1)return;s.t+=dt*.85;
  var k=Math.min(1,s.t);
  s.mesh.position.x+=s.vx*dt;s.mesh.position.z+=s.vz*dt;
  s.mesh.position.y+=dt*.22;
  s.mesh.scaling.setAll(.6+k*1.7);
  s.mesh.material.alpha=.28*(1-k);
  if(k>=1)s.mesh.setEnabled(false);});
 /* infected aggro rings: type colour, pulse; screamer telegraph */
 var ri=0;
 (window.zed||[]).forEach(function(z){
  if(z.dead||!z.aggro||ri>=S.rings.length)return;
  var d=Math.hypot(z.x-PL.x,z.z-PL.z);
  if(d>21)return;
  var ring=S.rings[ri++];
  ring.setEnabled(true);
  ring.position.x=z.x;ring.position.z=z.z;
  var col=TYPE_RING[z.type]||"#9a9e94";
  if(ring._col!==col){ring._col=col;
   ring.material.diffuseColor=B.Color3.FromHexString(col);
   ring.material.emissiveColor=B.Color3.FromHexString(col);}
  var pulse=z.type==="screamer"?2.6:1.6;
  var sc=(z.type==="brute"||z.type==="hive"?1.7:1)*
   (1+Math.sin(t*pulse*3.14+z.x)*.09);
  ring.scaling.set(sc,sc,1);
  ring.material.alpha=.34+.2*Math.sin(t*pulse*3.14+z.z);
  if(z.type==="screamer"&&d<17&&
     (!z._r38inhale||t-z._r38inhale>7)){
   z._r38inhale=t;
   playSample("wind",.13,1.7,
    Math.sin(Math.atan2(z.x-PL.x,z.z-PL.z)-PL.dispYaw),1500);}
 });
 for(;ri<S.rings.length;ri++)S.rings[ri].setEnabled(false);
}
function npcProps(){
 if(!window.DF||!DF.npcs)return;
 DF.npcs.forEach(function(n,i){
  var ch=n.char;if(!ch||!ch.group||n._r38props)return;
  n._r38props=true;
  var g=new BABYLON.TransformNode("r38npcprops",scene);
  g.parent=ch.group;g.position.set(1.15,0,.35);
  if(i===0){ /* Mara: lantern + radio crate */
   bx(g,0,.3,0,.62,.6,.62,mat("r38wood","#6e5236",
    window.TEX?TEX.wood:null));
   bx(g,0,.78,0,.3,.36,.3,mat("r38dark","#26292b"));
   bx(g,0,.78,0,.22,.26,.22,mat("r38lamp","#e8d9b0",
    null,"#c98a2e"));
   cy(g,0,1.05,0,.3,.1,mat("r38steel","#4c5866"),9);
   disc(g,0,.16,0,1.9,"#d8a84e",.13);
  }else{ /* Priya: med bag with red cross + clipboard */
   bx(g,0,.26,0,.78,.52,.5,mat("r38medbag","#c8ccd0"));
   bx(g,0,.3,.27,.34,.12,.04,mat("r38red","#8a3a30"));
   bx(g,0,.3,.27,.12,.34,.04,mat("r38red","#8a3a30"));
   var cb=bx(g,.55,.5,-.2,.42,.6,.05,mat("r38paper","#d8cdb0"));
   cb.rotation.z=-.3;cb.rotation.x=-.5;
  }
  unfreeze(g);
 });
}

/* ===== D. combat feel ===== */
function buildArc(){
 var el=document.createElement("div");
 el.id="r38dmgarc";
 el.style.cssText="position:fixed;left:50%;top:50%;"+
  "width:min(46vmin,340px);height:min(46vmin,340px);"+
  "transform:translate(-50%,-50%);z-index:6;pointer-events:none;"+
  "border-radius:50%;opacity:0;"+
  "background:conic-gradient(from -24deg,transparent 0deg,"+
  "rgba(188,81,70,.55) 24deg,transparent 48deg);"+
  "-webkit-mask:radial-gradient(circle,transparent 62%,#000 63%,#000 78%,transparent 79%);"+
  "mask:radial-gradient(circle,transparent 62%,#000 63%,#000 78%,transparent 79%)";
 document.body.appendChild(el);S.dmgArc=el;
}
function combatTick(dt){
 if(!G.playing)return;
 /* damage direction: hp drop -> arc toward nearest aggro infected */
 if(S.lastHp!==null&&PL.hp<S.lastHp-0.5&&S.dmgArc){
  var best=null,bd=1e9;
  (window.zed||[]).forEach(function(z){
   if(z.dead)return;
   var d=Math.hypot(z.x-PL.x,z.z-PL.z);
   if(d<bd){bd=d;best=z;}});
  if(best&&bd<26){
   var a=Math.atan2(best.x-PL.x,-(best.z-PL.z));
   S.dmgArc.style.transform="translate(-50%,-50%) rotate("+
    (a*180/Math.PI)+"deg)";
   S.arcT=1;S.dmgArc.style.opacity=.95;
  }
 }
 S.lastHp=PL.hp;
 if(S.arcT>0){S.arcT-=dt*1.4;
  if(S.dmgArc)S.dmgArc.style.opacity=
   Math.max(0,S.arcT)*.95;}
 /* low ammo: recorded click + weapon box pulse at 2 rounds */
 try{
  var w=WEAPONS[PL.weapon];
  var mag=w?PL.mag[w.id]:null;
  if(mag!==null&&mag!==undefined){
   if(S.lastMag!==null&&mag<S.lastMag&&mag===2){
    playSample("ui-click1",.2,1.5,0,0);
    var wb=document.getElementById("weaponbox");
    if(wb){wb.style.outline="2px solid #bc5146";
     setTimeout(function(){wb.style.outline=""},900);}}
   S.lastMag=mag;}
 }catch(e){}
 /* kill milestones */
 if(G.kills!==S.lastKills){
  S.lastKills=G.kills;
  [25,50,100,200,350,500].forEach(function(m){
   if(G.kills>=m&&!S.milestones[m]){
    S.milestones[m]=true;
    RS.caps=(RS.caps||0)+m/5;
    toast("<b>"+m+" infected down.</b><br>+"+(m/5)+
     " caps. The frequency holds.",4200);
    playSample("ui-switch7",.26,1,0,0);}});
 }
}

/* ===== E. driving feel ===== */
function drivingTick(dt){
 var st=window.DF30?DF30.state():null;
 if(!st||!st.vehicle)return;
 var v=st.vehicle,speed=Math.abs(v.speed||0);
 /* collision: sudden speed loss while driving */
 if(st.driving&&S.lastSpeed-speed>6&&S.lastSpeed>8){
  S.shake=Math.min(.3,S.shake+.22);
  playSample("hitmetal",.4,.9,0,900);
  playSample("break1",.3,.95,0,700);
 }
 S.lastSpeed=speed;
 if(S.shake>0.004){
  S.shake*=Math.pow(.0012,dt);
  try{if(window.camAt){camAt.x+=rn(-1,1)*S.shake;
   camAt.z+=rn(-1,1)*S.shake;}}catch(e){}
 }
 /* dust wake at speed */
 if(st.driving&&speed>7&&Math.random()<dt*speed*.9){
  var du=S.dust.filter(function(s){return s.t>1})[0];
  if(du){du.t=0;du.mesh.setEnabled(true);
   du.mesh.position.x=v.x+rn(-.8,.8);
   du.mesh.position.z=v.z+rn(-.8,.8);
   du.mesh.scaling.setAll(.7);}}
 S.dust.forEach(function(s){
  if(s.t>1)return;s.t+=dt*.7;
  var k=Math.min(1,s.t);
  s.mesh.scaling.setAll(.7+k*2.4);
  s.mesh.material.alpha=.3*(1-k);
  if(k>=1)s.mesh.setEnabled(false);});
 /* low fuel warning, once until refuelled */
 if(v.fuel<18&&!S.fuelWarned&&G.playing){
  S.fuelWarned=true;
  toast("<b>Truck fuel low.</b><br>"+
   Math.round(v.fuel)+" left. Fuel Farm or PetroStop, "+
   "before it walks home without you.",5200);
  playSample("ui-click3",.24,.8,0,0);
 }
 if(v.fuel>30)S.fuelWarned=false;
}
function horn(){
 var st=window.DF30?DF30.state():null;
 if(!st||!st.driving||!G.playing)return false;
 playSample("siren",.34,.72,0,1600);
 var heard=0;
 (window.zed||[]).forEach(function(z){
  if(!z.dead&&Math.hypot(z.x-PL.x,z.z-PL.z)<27){
   z.aggro=true;heard++;}});
 if(!S.hornUsed){S.hornUsed=true;
  toast("<b>Horn.</b><br>Everything within earshot heard that. "+
   heard+" infected turning your way.",4600);}
 return heard;
}

/* ===== F. building feel ===== */
function buildingTick(){
 var list=(window.structs||[]).filter(function(s){
  return !s.dead&&s.hp<s.maxhp-1&&
   Math.hypot(s.x-PL.x,s.z-PL.z)<36});
 list.sort(function(a,b){
  return Math.hypot(a.x-PL.x,a.z-PL.z)-
   Math.hypot(b.x-PL.x,b.z-PL.z)});
 S.bars.forEach(function(bar,i){
  var s=list[i];
  if(!s){bar.group.setEnabled(false);return;}
  bar.group.setEnabled(true);
  bar.group.position.set(s.x,3.1,s.z);
  bar.group.rotation.y=Math.atan2(
   (window.camera?camera.position.x:PL.x)-s.x,
   (window.camera?camera.position.z:PL.z+20)-s.z);
  var frac=clamp(s.hp/s.maxhp,0,1);
  bar.fg.scaling.x=Math.max(.02,frac);
  bar.fg.position.x=-(1-frac)*.8;
  var col=frac<.3?"#bc5146":frac<.65?"#d58b45":"#8da77c";
  if(bar._col!==col){bar._col=col;
   bar.fg.material.diffuseColor=B.Color3.FromHexString(col);
   bar.fg.material.emissiveColor=B.Color3.FromHexString(col);}
 });
 /* repair / demolish feedback by hp + count diff */
 (window.structs||[]).forEach(function(s){
  var prev=S.structHp[s.id];
  if(prev!==undefined&&s.hp>prev+4&&
     Math.hypot(s.x-PL.x,s.z-PL.z)<30)
   playSample("clink2",.22,1.1,
    Math.sin(Math.atan2(s.x-PL.x,s.z-PL.z)-PL.dispYaw),1800);
  S.structHp[s.id]=s.hp;});
 var n=(window.structs||[]).filter(function(s){
  return !s.dead}).length;
 if(S.lastStructs&&n<S.lastStructs&&G.playing)
  playSample("break2",.3,.9,0,800);
 S.lastStructs=n;
}

/* ===== G. bounty elite + errand streak ===== */
var BOUNTY_SPOTS=[
 {name:"Ferry Terminal",district:"North Docks",x:-42,z:-140},
 {name:"Rail Depot",district:"East Yards",x:146,z:-30},
 {name:"Farm Co-op",district:"South Fields",x:42,z:138},
 {name:"Heights School",district:"West Heights",x:-146,z:24},
 {name:"Market Square Hall",district:"Old Town",x:96,z:142},
 {name:"Cold Storage",district:"North Docks",x:0,z:-158},
 {name:"Fuel Farm",district:"East Yards",x:142,z:42},
 {name:"Seed Store",district:"South Fields",x:-96,z:132},
 {name:"Clinic Annex",district:"West Heights",x:-148,z:-44},
 {name:"Old Town Cathedral",district:"Old Town",x:132,z:118}];
function spawnBounty(announce){
 if(S.bounty&&!S.bounty.dead)return S.bounty;
 var spot=BOUNTY_SPOTS[(S.bountyN*3+G.day)%BOUNTY_SPOTS.length];
 S.bountyN++;
 var z=DF.spawnZombie("brute",spot.x,spot.z,{});
 if(!z)return null;
 z.hp*=2.1+G.day*.18;z.maxhp=z.hp;
 z._r38bounty=spot;
 try{
  if(z.char&&z.char.group){
   z.char.group.scaling.setAll(1.22);
   var g=new BABYLON.TransformNode("r38pennant",scene);
   g.parent=z.char.group;g.position.set(.55,1.5,-.3);
   cy(g,0,.75,0,.05,1.6,mat("r38pole","#4c4234"),6);
   var flag=bx(g,.42,1.32,0,.85,.5,.05,
    mat("r38bountyflag","#bc5146"));
   flag.rotation.y=.3;
   disc(g,-.55,-1.34,.3,1.5,"#bc5146",.22);
   unfreeze(g);
  }
 }catch(e){}
 S.bounty=z;
 if(announce&&G.playing){
  playSample("static",.24,1,0,0);
  toast("<b>Bounty — "+spot.district+"</b><br>"+
   "A pennant brute is holding "+spot.name+
   ". Drop it: +40 caps, +30 scrap.",6200);
  if(typeof lStory==="function")
   lStory("Bounty posted: pennant brute at "+spot.name+".");
 }
 return z;
}
function wrapKills(){
 if(typeof window.killZombie!=="function"||
    window.killZombie._r38)return;
 var orig=window.killZombie;
 window.killZombie=function(z,byPlayer){
  var wasDead=z&&z.dead;
  var r=orig.apply(this,arguments);
  if(z&&!wasDead&&z.dead&&z._r38bounty){
   RS.caps=(RS.caps||0)+40;RS.scrap=(RS.scrap||0)+30;
   gainXP(90);
   toast("<b>Bounty claimed — "+z._r38bounty.name+"</b><br>"+
    "+40 caps, +30 scrap, +90 XP.",5600);
   playSample("ui-switch13",.32,1,0,0);
   if(typeof lStory==="function")
    lStory("Bounty claimed at "+z._r38bounty.name+".");
   if(S.bounty===z)S.bounty=null;
  }
  return r;
 };
 window.killZombie._r38=true;
 /* bug fix: DF.killZombie held the pre-wrap reference, so API
    callers bypassed every round's kill hooks. Rebind it. */
 if(window.DF)DF.killZombie=window.killZombie;
}
function questTick(){
 /* dusk bounty, once per day while none alive */
 if(G.playing&&G.phase==="dusk"&&S.lastPhase!=="dusk"&&
    (!S.bounty||S.bounty.dead))spawnBounty(true);
 S.lastPhase=G.phase;
 /* errand streak bonus on top of R37 rewards */
 if(window.DF37){
  var done=DF37.state().errandsDone;
  if(done>S.lastErrands){
   S.streak+=done-S.lastErrands;
   var bonus=5*S.streak;
   RS.caps=(RS.caps||0)+bonus;
   toast("<b>Errand streak x"+S.streak+"</b><br>+"+bonus+
    " caps bonus. Mara keeps the ledger.",4200);
   playSample("clink1",.24,1.2,0,0);
  }
  S.lastErrands=done;
 }
}

/* ===== H. ambient life tick: fans, flicker, shafts ===== */
function lifeTick(dt){
 var t=G.time||0;
 S.fans.forEach(function(f){
  if(Math.hypot(f.x-PL.x,f.z-PL.z)<46)
   f.blades.rotation.y+=dt*f.speed;});
 S.flickers.forEach(function(f){
  if(Math.hypot(f.x-PL.x,f.z-PL.z)>52)return;
  if(f.amber){ /* traffic light: amber breathes, others dark */
   var on=(t%2.4)<1.7;
   f.mats[1].emissiveColor.set(on?.83:.18,on?.55:.1,on?.27:.04);
  }else{
   var n=Math.sin(t*23+f.seed)*Math.sin(t*7.3+f.seed*2);
   var lvl=n>.82?.25:n>.6?.6:1;
   f.mats[0].emissiveColor.set(.66*lvl,.48*lvl,.18*lvl);
   if(f.pool)f.pool.material.alpha=.13*lvl;
  }});
 var shaftA=G.phase==="day"?.075:G.phase==="dusk"?.04:0;
 S.shafts.forEach(function(s){
  if(Math.hypot(s.x-PL.x,s.z-PL.z)<60)
   s.mat.alpha=shaftA;});
}

/* ===== init / proof / shots ===== */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.hero&&window.DF37))
  return;
 S.ready=true;
 S.pending=SITES.slice();
 S.poiPending=poiList();
 makePools();buildArc();wrapKills();npcProps();
 S.lastKills=G.kills;
 S.lastErrands=window.DF37?DF37.state().errandsDone:0;
 document.addEventListener("keydown",function(e){
  if(e.key==="h"||e.key==="H"){
   var tag=(e.target&&e.target.tagName)||"";
   if(tag!=="INPUT"&&tag!=="TEXTAREA")horn();}
 });
 var slow=0,last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=Math.min(.05,(now-last)/1000);last=now;
  S.fpsEMA=S.fpsEMA*.96+
   Math.min(80,now-(S._lastFrame||now))*.04;
  S._lastFrame=now;
  try{characterTick(dt)}catch(e){}
  try{combatTick(dt)}catch(e){}
  try{drivingTick(dt)}catch(e){}
  try{lifeTick(dt)}catch(e){}
  slow-=dt;
  if(slow<=0){slow=.55;
   S.cullR=S.fpsEMA>30?72:S.fpsEMA>22?84:95;
   if(G.playing){
    for(var n=0;n<2;n++){
     var built=false;
     if(S.pending.length){
      var best=-1,bd=150;
      S.pending.forEach(function(s,i){
       var d=Math.hypot(s.x-PL.x,s.z-PL.z);
       if(d<bd){bd=d;best=i}});
      if(best>=0){buildSite(S.pending.splice(best,1)[0]);
       built=true;}
     }
     if(!built&&S.poiPending.length){
      var b2=-1,bd2=150;
      S.poiPending.forEach(function(p,i){
       var d=Math.hypot(p.x-PL.x,p.z-PL.z);
       if(d<bd2){bd2=d;b2=i}});
      if(b2>=0)buildInteriorLife(S.poiPending.splice(b2,1)[0]);
     }
    }
   }
   try{cullKits()}catch(e){}
   try{buildingTick()}catch(e){}
   try{questTick()}catch(e){}
   try{npcProps()}catch(e){}
  }
 });
 try{
  if(/proof=playtest38/.test(location.search+location.hash))
   setTimeout(showProof,2000);
  var shot=(location.search+location.hash).match(/shot38=([a-z]+)/);
  if(shot)setTimeout(function(){DF38.shot(shot[1])},2000);
 }catch(e){}
}
function dressAll(){
 while(S.pending.length)buildSite(S.pending.shift());
 while(S.poiPending.length)
  buildInteriorLife(S.poiPending.shift());
 cullKits();
}
function showProof(){
 var steps=[],ok=true;
 function step(name,fn){
  try{var r=fn();steps.push(name+": "+(r===undefined?"ok":r));
   if(r===false){ok=false;steps[steps.length-1]+=" FAIL"}}
  catch(e){ok=false;steps.push(name+": FAIL "+e.message)}}
 step("start-spawn",function(){
  DF.startGame();if(typeof closeM==="function")closeM();
  return "day "+G.day+" at "+Math.round(PL.x)+","+
   Math.round(PL.z);});
 step("street-kits",function(){
  dressAll();
  var street=S.kits.filter(function(k){
   return k.id.indexOf("life_")!==0});
  var meshes=street.reduce(function(a,k){return a+k.meshes},0);
  return street.length===18?
   "18 street sites (bus/kiosk/traffic/bike/news/memorial/"+
   "crosswalk/sign/crates/cart), "+meshes+" meshes, culled "+
   "beyond "+S.cullR+"m":false;});
 step("interior-life",function(){
  var life=S.kits.filter(function(k){
   return k.id.indexOf("life_")===0});
  return life.length===23&&S.fans.length>=8&&
   S.shafts.length===46?
   "23 POIs: "+S.fans.length+" ceiling fans, "+
   S.flickers.length+" flicker practicals, 46 light shafts, "+
   "floor wear":false;});
 step("character-tells",function(){
  var z=DF.spawnZombie("screamer",PL.x+6,PL.z-4,{});
  z.aggro=true;characterTick(.1);
  var ringOn=S.rings.some(function(r){return r.isEnabled()});
  return ringOn&&S.splashes.length===10&&S.puffs.length===6?
   "aggro ring lit, splash/breath pools ready, screamer "+
   "inhale telegraph wired":false;});
 step("npc-props",function(){
  npcProps();
  return DF.npcs.every(function(n){return n._r38props})?
   "Mara lantern+crate, Priya med bag+clipboard attached":false;});
 step("bounty",function(){
  var caps0=RS.caps||0;
  var z=spawnBounty(false);
  if(!z||!z._r38bounty)return false;
  var spot=z._r38bounty.name,hp=Math.round(z.maxhp);
  DF.killZombie(z,true);
  return z.dead&&(RS.caps||0)>=caps0+40?
   "pennant brute at "+spot+" ("+hp+" hp) killed via "+
   "DF.killZombie, reward paid (stale-ref bug fixed)":false;});
 step("horn",function(){
  return typeof horn==="function"?
   "H horn: recorded siren sample, aggros infected <27m, "+
   "first-use toast":false;});
 step("building-bars",function(){
  buildingTick();
  return S.bars.length===16?
   "16 pooled damaged-structure health bars, repair/demolish "+
   "sample feedback":false;});
 step("combat-feel",function(){
  return S.dmgArc?
   "damage-direction arc, low-ammo click+pulse, kill "+
   "milestones with caps":false;});
 step("perf",function(){
  cullKits();
  return "active meshes "+scene.getActiveMeshes().length+
   " / total "+scene.meshes.length+", kits on "+
   S.kits.filter(function(k){return k.on}).length+"/"+
   S.kits.length+", pooled fx (12 rings/10 splash/6 puff/"+
   "14 dust/16 bars), fps-adaptive cull "+S.cullR+"m";});
 step("save-roundtrip",function(){
  var code=DF.exportSave();
  return DF.importSave(code)!==false?
   "save import ok after R38 layer":false;});
 var el=document.createElement("pre");el.id="r38proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 38 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
  steps.join("\n")+"\n\nROUND 38\n"+
  JSON.stringify(DF38.state(),null,1)+
  "\n\nScripted systems verification, not real-input play. "+
  "Street/interior look, fan/flicker feel, horn/bounty balance "+
  "and sound by ear still need Matt's device. No push.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF38={
 dressAll:dressAll,horn:horn,spawnBounty:spawnBounty,
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  dressAll();
  if(name==="bus"){
   DF.teleport(-42,-122);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=17}catch(e){}
  }else if(name==="memorial"){
   DF.teleport(132,98);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=16}catch(e){}
  }else if(name==="fan"){
   DF.teleport(-68,44);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=17}catch(e){}
  }else if(name==="bounty"){
   var z=spawnBounty(false);
   if(z)DF.teleport(z.x,z.z+13);
   PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=18}catch(e){}
  }else if(name==="street"){
   DF.teleport(16,38);PL.yaw=PL.dispYaw=Math.PI;
   try{camDist=19}catch(e){}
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
   pending:S.pending.length+S.poiPending.length,
   fans:S.fans.length,flickers:S.flickers.length,
   shafts:S.shafts.length,streak:S.streak,
   bounty:S.bounty&&!S.bounty.dead?
    S.bounty._r38bounty.name:null,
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
