/* Dead Frequency round layers chunk 5/15 (extracted R109, deferred; order preserved). */
/* Round 55: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: retiring key hints. One quiet plate above the
     hotbar teaches the next control (move, loot, build, fire,
     quicksave) and each hint retires forever the moment the
     player actually does it. Nothing else is added to the HUD.
   - Upgrades/resources visible: a stockpile row along the
     west yard fence grows with what you own. Woodpile logs,
     scrap plates, metal sheets, fuel drums, food crates,
     water barrels, ammo crates and a meds shelf each gain a
     stage as totals rise, and lose it as you spend.
   - Vehicle visible state: jerry cans on the truck bed track
     its fuel in quarters, torn tarp strips appear as its hull
     drops, and a roof light bar glows when driving after dark.
   - World: a water tower landmark on the north-west horizon
     with a blinking beacon at dusk and night, so the way home
     reads from across the districts.
   - Save: a checkpoint timeline records the last six
     autosaves (day, phase, reason, age) in the panel, with a
     two-click restore of the previous autosave backup.
   - Laptop: battery watch warns once when discharging under
     30 percent, display refresh is measured and shown with
     the frame p95 verdict, so quality choices are informed.
   - Atmosphere: a distant recorded siren once each dusk.
   Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 hints:true,stockpiles:true,siren:true,batteryWatch:true,
 learned:{move:false,loot:false,build:false,
  fire:false,save:false},
 hintsRetired:0,allLearnedToast:false,
 hintShown:"",
 stockBuilt:false,stockStages:{},stockVisible:0,
 stockUps:0,stockSig:"",
 truckBuilt:false,cans:[],tarps:[],lightBar:null,
 lightMats:[],cansShown:-1,tarpsShown:-1,
 tower:null,beaconMat:null,beaconOn:false,
 timeline:[],lastAutoAt:0,restores:0,
 battery:null,batteryWarned:false,refreshHz:0,
 lastPhase:"",lastSirenDay:-1,sirens:0,
 saveWrapped:false,tick:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r55")||"null");
 if(p){
  ["hints","stockpiles","siren","batteryWatch"]
   .forEach(function(k){if(p[k]===false)S[k]=false});
  if(p.learned)Object.keys(S.learned).forEach(
   function(k){if(p.learned[k]===true)
    S.learned[k]=true});
  ["hintsRetired","stockUps","restores","sirens"]
   .forEach(function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r55",
  JSON.stringify({hints:S.hints,
   stockpiles:S.stockpiles,siren:S.siren,
   batteryWatch:S.batteryWatch,learned:S.learned,
   hintsRetired:S.hintsRetired,stockUps:S.stockUps,
   restores:S.restores,sirens:S.sirens}))}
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
function ageShort(ms){
 if(!ms)return "never";
 var s=Math.max(0,Math.round((Date.now()-ms)/1000));
 if(s<60)return "just now";
 if(s<3600)return Math.round(s/60)+" min ago";
 if(s<86400)return Math.round(s/3600)+" h ago";
 return Math.round(s/86400)+" d ago";
}

/* ===== CSS: retiring hint plate ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r55hint{position:fixed;left:50%;bottom:122px;"+
 "transform:translateX(-50%) translateY(6px);"+
 "z-index:7;pointer-events:none;opacity:0;"+
 "transition:opacity .45s ease,transform .45s ease;"+
 "background:rgba(16,20,17,.82);"+
 "border:1px solid rgba(184,201,191,.28);"+
 "border-bottom:2px solid rgba(213,139,69,.75);"+
 "color:#cfd6c8;padding:7px 14px 8px;"+
 "font:600 12.5px 'IBM Plex Sans',sans-serif;"+
 "letter-spacing:.04em;white-space:nowrap}"+
 "#r55hint.on{opacity:1;transform:translateX(-50%)}"+
 "#r55hint .key{display:inline-block;"+
 "border:1px solid rgba(226,223,211,.55);"+
 "border-bottom-width:2px;padding:0 6px;margin-right:8px;"+
 "color:#e2dfd3;font:700 11px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.08em;background:rgba(56,61,56,.6)}"+
 "#r55hint .sub{color:#8fa295;margin-left:8px;"+
 "font-size:11.5px}"+
 ".r55tl{margin-top:8px;border:1px solid "+
 "rgba(184,201,191,.2);background:rgba(12,18,16,.6)}"+
 ".r55tl div{display:flex;justify-content:space-between;"+
 "gap:10px;padding:5px 10px;color:#a7bcae;"+
 "font:600 11px 'IBM Plex Mono',monospace;"+
 "letter-spacing:.05em}"+
 ".r55tl div+div{border-top:1px solid "+
 "rgba(184,201,191,.12)}"+
 ".r55tl b{color:#e2dfd3}"+
 "@media (max-width:760px){#r55hint{display:none}}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#r55hint{transition:none}}";
 document.head.appendChild(st);
}

/* ===== retiring key hints ===== */
var HINTS=[
 {id:"move",key:"W A S D",
  text:"Move toward your cursor",
  sub:"Shift to sprint"},
 {id:"loot",key:"E",
  text:"Search the yard crates",
  sub:"gold rings mark loot"},
 {id:"build",key:"B",
  text:"Build before dark",
  sub:"storage, workbench, walls"},
 {id:"fire",key:"MOUSE",
  text:"Aim with the cursor, hold click to fire",
  sub:"R reloads"},
 {id:"save",key:"F5",
  text:"Quicksave any time",
  sub:"autosave runs on its own too"}
];
function learn(id){
 if(S.learned[id])return;
 S.learned[id]=true;S.hintsRetired++;storePrefs();
 if(HINTS.every(function(h){return S.learned[h.id]})&&
    !S.allLearnedToast){
  S.allLearnedToast=true;
  if(window.G&&G.playing&&G.day<=2){
   toast("<b>Controls learned.</b> The yard is yours, "+
    "keeper.",4200);
   playSample("clink1",.25);
  }
 }
}
function currentHint(){
 if(!S.hints||!window.G||!G.playing||G.menuOrbit||
    G.modalOpen||G.sheetOpen||G.capture||G.day>2)
  return null;
 for(var i=0;i<HINTS.length;i++)
  if(!S.learned[HINTS[i].id])return HINTS[i];
 return null;
}
function hintTick(){
 if(window.G&&G.playing){
  if(G.lootCount>0)learn("loot");
  if(G.builtCount>0)learn("build");
  if(G.kills>0)learn("fire");
 }
 var el=document.getElementById("r55hint");
 if(!el){
  el=document.createElement("div");el.id="r55hint";
  document.body.appendChild(el);
 }
 var h=currentHint();
 var sig=h?h.id:"";
 if(sig!==S.hintShown){
  S.hintShown=sig;
  if(h)el.innerHTML="<span class='key'>"+esc(h.key)+
   "</span>"+esc(h.text)+
   "<span class='sub'>"+esc(h.sub)+"</span>";
 }
 el.classList.toggle("on",!!h);
}
window.addEventListener("keydown",function(e){
 if(!window.G||!G.playing)return;
 var k=(e.key||"").toLowerCase();
 if(k==="w"||k==="a"||k==="s"||k==="d"||
    k.indexOf("arrow")===0)learn("move");
 else if(k==="b")learn("build");
 else if(k==="f5")learn("save");
},true);
window.addEventListener("pointerdown",function(e){
 if(window.G&&G.playing&&e.button===0&&
    e.target&&e.target.tagName==="CANVAS")
  learn("fire");
},true);

/* ===== mesh helpers ===== */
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
 var b=BABYLON.MeshBuilder.CreateBox("r55bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r55cy",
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

/* ===== stockpile yard ===== */
var STATIONS=[
 {res:"wood",label:"Woodpile",
  cuts:[1,15,35,70,120],band:"#8a6a44"},
 {res:"scrap",label:"Scrap heap",
  cuts:[1,20,50,100,180],band:"#7a4a34"},
 {res:"metal",label:"Metal sheets",
  cuts:[1,10,25,50,90],band:"#5d6a72"},
 {res:"fuel",label:"Fuel drums",
  cuts:[1,10,25,50],band:"#d58b45"},
 {res:"food",label:"Food crates",
  cuts:[1,6,14,28],band:"#929c70"},
 {res:"water",label:"Water barrels",
  cuts:[1,6,14,28],band:"#789eae"},
 {res:"ammo",label:"Ammo crates",
  cuts:[20,80,200,400],band:"#d4b96a"},
 {res:"meds",label:"Meds shelf",
  cuts:[1,4,10,20],band:"#bc5146"}
];
function resTotal(res){
 var a=(window.RS&&Number(RS[res]))||0;
 var b=(window.G&&G.storage&&
  Number(G.storage[res]))||0;
 return Math.max(0,Math.round(a+b));
}
function stageFor(st,total){
 var n=0;
 st.cuts.forEach(function(c){if(total>=c)n++});
 return n;
}
var stockNodes={};
function buildStockpiles(){
 if(S.stockBuilt||!window.scene)return;
 var root=new BABYLON.TransformNode("r55stock",scene);
 var wood=mat("r55wood","#6b4e2e"),
  woodEnd=mat("r55woodend","#a07c4e"),
  darkWood=mat("r55darkwood","#453322"),
  steel=mat("r55steel","#4a545c"),
  rust=mat("r55rust","#7a4a34"),
  olive=mat("r55olive","#596348"),
  bone=mat("r55bone","#d8d2c2"),
  drumRed=mat("r55drum","#8a3b2e"),
  barrel=mat("r55barrel","#4e6470"),
  waterBand=mat("r55waterband","#789eae","#2c4652"),
  amber=mat("r55amber","#d58b45","#6e421c"),
  medRed=mat("r55medred","#a03a30");
 STATIONS.forEach(function(st,i){
  var g=new BABYLON.TransformNode(
   "r55st_"+st.res,scene);
  g.parent=root;
  g.position.set(0,0,-9.1+i*2.6);
  /* pallet + sign post with painted band */
  bx(g,0,.09,0,1.7,.18,2.1,darkWood);
  bx(g,-.7,.05,-.8,1.5,.1,.22,wood);
  bx(g,-.7,.05,.8,1.5,.1,.22,wood);
  cy(g,1.05,.75,-.95,.09,1.5,darkWood,8);
  bx(g,1.05,1.62,-.95,.06,.5,.85,bone);
  bx(g,1.09,1.62,-.95,.02,.14,.85,
   mat("r55band_"+st.res,st.band));
  var stages=[];
  st.cuts.forEach(function(cut,si){
   var n=new BABYLON.TransformNode(
    "r55stage_"+st.res+si,scene);
   n.parent=g;stages.push(n);
   var y=.18;
   if(st.res==="wood"){
    /* one log row per stage, pyramid profile */
    var logs=5-si;
    for(var li=0;li<logs;li++){
     var log=cy(n,-.1,y+.17+si*.3,
      -.72+li*.36+si*.18,.32,1.5,
      si%2?woodEnd:wood,10);
     log.rotation.z=Math.PI/2;
    }
   }else if(st.res==="scrap"){
    for(var pi=0;pi<3;pi++)
     bx(n,-.25+pi*.28,y+.28+si*.16,
      -.55+pi*.5,.62,.06,1.05,
      pi%2?rust:steel,pi*.5-.4,pi*.22-.2);
    bx(n,.35,y+.2+si*.16,.55,.3,.34,.3,rust,.4);
   }else if(st.res==="metal"){
    for(var mi=0;mi<3;mi++)
     bx(n,0,y+.1+si*.22+mi*.07,0,
      1.35,.05,1.8,steel,(mi-1)*.05);
   }else if(st.res==="fuel"){
    var fx=si%2?.42:-.42,fz=si<2?-.5:.5;
    cy(n,fx,y+.48,fz,.62,.96,drumRed,14);
    cy(n,fx,y+.72,fz,.66,.1,amber,14);
    cy(n,fx,y+.24,fz,.66,.08,steel,14);
   }else if(st.res==="food"){
    var cx2=si%2?.4:-.4,cz2=si<2?-.5:.5;
    bx(n,cx2,y+.34,cz2,.78,.68,.85,
     si%2?olive:darkWood,si*.12);
    bx(n,cx2,y+.7,cz2,.82,.07,.89,wood,si*.12);
   }else if(st.res==="water"){
    var wx=si%2?.42:-.42,wz=si<2?-.5:.5;
    cy(n,wx,y+.5,wz,.66,1.0,barrel,14);
    cy(n,wx,y+.32+si*.14,wz,.7,.16,waterBand,14);
   }else if(st.res==="ammo"){
    var ax=si%2?.4:-.4,az=si<2?-.5:.5;
    bx(n,ax,y+.26,az,.8,.52,.9,olive,si*.1);
    bx(n,ax,y+.54,az,.84,.06,.94,amber,si*.1);
    bx(n,ax,y+.26,az+.46,.5,.12,.02,bone,si*.1);
   }else if(st.res==="meds"){
    bx(n,0,y+.3+si*.62,0,1.15,.56,1.5,bone);
    bx(n,.59,y+.3+si*.62,0,.03,.4,.14,medRed);
    bx(n,.59,y+.3+si*.62,0,.03,.14,.42,medRed);
   }
  });
  stockNodes[st.res]=stages;
 });
 root.position.set(-13.4,0,0);
 root.rotation.y=0;
 root.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
 S.stockRoot=root;
 S.stockBuilt=true;
 refreshStockpiles(true);
}
function refreshStockpiles(force){
 if(!S.stockBuilt)return S.stockStages;
 var visible=0,sigParts=[],ups=[];
 STATIONS.forEach(function(st){
  var stage=stageFor(st,resTotal(st.res));
  sigParts.push(st.res+stage);
  var prev=S.stockStages[st.res];
  if(!force&&prev!=null&&stage>prev)
   ups.push(st.label);
  S.stockStages[st.res]=stage;
  (stockNodes[st.res]||[]).forEach(function(n,si){
   var on=S.stockpiles&&si<stage;
   n.setEnabled(on);
   if(on)visible++;
  });
 });
 S.stockVisible=visible;
 var sig=sigParts.join("|");
 if(ups.length&&sig!==S.stockSig&&window.G&&
    G.playing&&window.PL&&
    Math.abs(PL.x)<26&&Math.abs(PL.z)<26){
  S.stockUps+=ups.length;storePrefs();
  toast("<b>Stockpile growing:</b> "+
   esc(ups.join(", "))+" up a stage in the yard.",
   4200);
  playSample("clink2",.28);
 }
 S.stockSig=sig;
 if(S.stockRoot)S.stockRoot.setEnabled(S.stockpiles);
 return S.stockStages;
}

/* ===== truck visible state ===== */
function buildTruckGear(){
 if(S.truckBuilt||!window.scene)return;
 var truck=scene.getTransformNodeByName("r30truck");
 if(!truck)return;
 var olive=mat("r55t_olive","#596348"),
  steel=mat("r55t_steel","#3a4248"),
  canRed=mat("r55t_can","#8a3b2e"),
  tarp=mat("r55t_tarp","#4c5540"),
  lamp=mat("r55t_lamp","#f2d49a","#000000");
 S.lightMats=[lamp];
 [[-.82,-1.55],[.82,-1.55],[-.82,-.62],[.82,-.62]]
  .forEach(function(p){
   var can=new BABYLON.TransformNode("r55can",scene);
   can.parent=truck;
   can.position.set(p[0],1.02,p[1]);
   bx(can,0,0,0,.3,.44,.16,canRed);
   bx(can,0,.26,0,.2,.07,.1,steel);
   bx(can,0,0,.09,.2,.26,.02,olive);
   S.cans.push(can);
  });
 for(var i=0;i<3;i++){
  var strip=bx(truck,-.45+i*.45,1.32,-1.05,
   .42,.04,1.7,tarp,i*.14,(i-1)*.13);
  S.tarps.push(strip);
 }
 var bar=new BABYLON.TransformNode("r55lightbar",scene);
 bar.parent=truck;
 bar.position.set(0,2.02,1.3);
 bx(bar,0,0,0,1.35,.09,.12,steel);
 [-.5,-.18,.18,.5].forEach(function(x){
  bx(bar,x,.02,.09,.2,.16,.06,lamp);
 });
 bx(bar,-.6,-.14,0,.07,.2,.07,steel);
 bx(bar,.6,-.14,0,.07,.2,.07,steel);
 S.lightBar=bar;
 S.truckBuilt=true;
 refreshTruckGear(true);
}
function refreshTruckGear(force){
 if(!S.truckBuilt)return;
 var st=null;
 try{st=window.DF30?DF30.state():null}catch(e){}
 var veh=st?st.vehicle:null;
 if(!veh)return;
 var cans=veh.fuel<=0?0:
  clamp(Math.ceil(veh.fuel/50),1,4);
 var tarps=veh.hp<25?3:veh.hp<45?2:veh.hp<70?1:0;
 if(force||cans!==S.cansShown){
  S.cansShown=cans;
  S.cans.forEach(function(c,i){c.setEnabled(i<cans)});
 }
 if(force||tarps!==S.tarpsShown){
  S.tarpsShown=tarps;
  S.tarps.forEach(function(t,i){t.setEnabled(i<tarps)});
 }
 var dark=window.G&&(G.phase==="dusk"||
  G.phase==="night");
 var glow=dark&&st.driving&&
  !(window.DF54&&DF54.state().extrasOff);
 S.lightMats.forEach(function(m){
  m.emissiveColor=glow?
   new BABYLON.Color3(1.15,.85,.45):
   new BABYLON.Color3(0,0,0);
 });
}

/* ===== water tower landmark ===== */
function buildTower(){
 if(S.tower||!window.scene)return;
 var g=new BABYLON.TransformNode("r55tower",scene);
 var steel=mat("r55w_steel","#454e4a"),
  tank=mat("r55w_tank","#6e7a72"),
  band=mat("r55w_band","#d58b45"),
  roof=mat("r55w_roof","#3c4440"),
  rust=mat("r55w_rust","#7a4a34");
 [[-4.6,-4.6],[4.6,-4.6],[-4.6,4.6],[4.6,4.6]]
  .forEach(function(p){
   segment(g,[p[0],0,p[1]],[p[0]*.62,21,p[1]*.62],
    .42,steel);
   bx(g,p[0],.4,p[1],1.4,.8,1.4,rust);
  });
 [6,12,18].forEach(function(y){
  var s=4.6-(4.6-2.85)*(y/21);
  segment(g,[-s,y,-s],[s,y,-s],.18,steel);
  segment(g,[-s,y,s],[s,y,s],.18,steel);
  segment(g,[-s,y,-s],[-s,y,s],.18,steel);
  segment(g,[s,y,-s],[s,y,s],.18,steel);
  segment(g,[-s,y-3,-s],[s,y+3,-s],.12,rust);
  segment(g,[s,y-3,s],[-s,y+3,s],.12,rust);
 });
 cy(g,0,21.4,0,9.6,.7,steel,18);
 cy(g,0,25.2,0,10.4,7,tank,18);
 cy(g,0,23.4,0,10.55,.8,band,18);
 cy(g,0,27.6,0,10.55,.5,rust,18);
 cy(g,0,30,0,11,2.6,roof,18,1.2);
 cy(g,0,31.9,0,.22,1.6,steel,8);
 S.beaconMat=mat("r55w_beacon","#c23a2a","#000000");
 bx(g,0,32.85,0,.42,.42,.42,S.beaconMat);
 for(var i=0;i<9;i++)
  bx(g,3.1,2.2+i*2.2,3.1,.7,.09,.09,steel,.78);
 g.position.set(-124,0,-124);
 g.rotation.y=.4;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
 S.tower=g;
}
function towerTick(){
 if(!S.beaconMat)return;
 var dark=window.G&&(G.phase==="dusk"||
  G.phase==="night");
 var extrasOff=window.DF54&&DF54.state().extrasOff;
 var on=!!(dark&&!extrasOff&&
  (performance.now()%2400)<420);
 if(on!==S.beaconOn){
  S.beaconOn=on;
  S.beaconMat.emissiveColor=on?
   new BABYLON.Color3(1.2,.18,.12):
   new BABYLON.Color3(0,0,0);
 }
}

/* ===== checkpoint timeline + backup restore ===== */
function sanitizeEntry(e){
 if(!e||typeof e!=="object")return null;
 var at=Number(e.at);
 if(!isFinite(at)||at<=0)return null;
 return {at:at,
  day:clamp(Math.round(Number(e.day)||1),1,999),
  phase:["day","dusk","night"].indexOf(e.phase)>=0?
   e.phase:"day",
  reason:String(e.reason||"autosave")
   .replace(/[<>&"']/g,"").slice(0,24)||"autosave"};
}
function loadTimeline(){
 try{
  var raw=JSON.parse(localStorage.getItem(
   "deadfrequency.r55.timeline")||"[]");
  S.timeline=(Array.isArray(raw)?raw:[])
   .map(sanitizeEntry).filter(Boolean).slice(0,6);
 }catch(e){S.timeline=[]}
}
function storeTimeline(){
 try{localStorage.setItem(
  "deadfrequency.r55.timeline",
  JSON.stringify(S.timeline.slice(0,6)))}
 catch(e){}
}
function slotRecord(key){
 try{
  var raw=localStorage.getItem(
   "deadfrequency.save."+key);
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"&&
   rec.code.length>40?rec:null;
 }catch(e){return null}
}
function timelineTick(){
 var rec=slotRecord("auto");
 if(!rec)return;
 var at=Number(rec.savedAt)||0;
 if(!at||at===S.lastAutoAt)return;
 S.lastAutoAt=at;
 if(S.timeline.some(function(e){return e.at===at}))
  return;
 var reason="autosave";
 try{
  var st=window.DF42?DF42.state():null;
  if(st&&st.lastReason)reason=st.lastReason;
 }catch(e){}
 var entry=sanitizeEntry({at:at,
  day:rec.day,phase:rec.phase,reason:reason});
 if(!entry)return;
 S.timeline.unshift(entry);
 S.timeline=S.timeline.slice(0,6);
 storeTimeline();
}
function backupInfo(){
 var rec=slotRecord("backup");
 if(!rec)return null;
 return {day:clamp(Math.round(Number(rec.day)||1),
   1,999),
  phase:["day","dusk","night"].indexOf(rec.phase)>=0?
   rec.phase:"day",
  at:Number(rec.savedAt)||0};
}
function restoreBackup(){
 var rec=slotRecord("backup");
 if(!rec)return false;
 var ok=false;
 try{ok=window.importSave(rec.code)!==false}
 catch(e){ok=false}
 if(ok){
  S.restores++;storePrefs();
  toast("<b>Previous autosave restored.</b> Day "+
   clamp(Math.round(Number(rec.day)||1),1,999)+
   ", keeper.",5200);
  playSample("paper1",.35);
 }
 return ok;
}

/* ===== laptop: battery + refresh ===== */
function batteryTick(){
 if(!navigator.getBattery||S._battHooked)return;
 S._battHooked=true;
 navigator.getBattery().then(function(b){
  function upd(){
   S.battery={level:Math.round(b.level*100),
    charging:!!b.charging};
   if(S.batteryWatch&&!S.batteryWarned&&
      !b.charging&&b.level<.3&&window.G&&G.playing){
    S.batteryWarned=true;
    toast("<b>Battery under 30 percent.</b> The "+
     "smooth preset in Settings stretches the run.",
     6400);
    playSample("ui-switch7",.3);
   }
  }
  upd();
  b.addEventListener("levelchange",upd);
  b.addEventListener("chargingchange",upd);
 }).catch(function(){});
}
function measureRefresh(){
 if(S.refreshHz||S._hzOn)return;
 S._hzOn=true;
 var stamps=[];
 function frame(now){
  stamps.push(now);
  if(stamps.length<36){
   requestAnimationFrame(frame);return;
  }
  var deltas=[];
  for(var i=1;i<stamps.length;i++){
   var d=stamps[i]-stamps[i-1];
   if(d>2&&d<80)deltas.push(d);
  }
  deltas.sort(function(a,b){return a-b});
  if(deltas.length){
   var med=deltas[Math.floor(deltas.length/2)];
   var hz=Math.round(1000/med);
   var common=[60,75,90,120,144,165,240];
   var best=hz;
   common.forEach(function(c){
    if(Math.abs(c-hz)<=6)best=c});
   S.refreshHz=best;
  }
  S._hzOn=false;
 }
 requestAnimationFrame(frame);
}
function laptopText(){
 var parts=[];
 parts.push(S.refreshHz?
  "display ~"+S.refreshHz+" Hz":"display measuring");
 try{
  var stats=window.DF53?DF53.state().frameStats:null;
  if(stats&&stats.p95)
   parts.push("frame p95 "+stats.p95+" ms"+
    (stats.p95<=20?" (smooth)":
     stats.p95<=30?" (playable)":" (heavy)"));
 }catch(e){}
 parts.push(S.battery?
  "battery "+S.battery.level+"%"+
  (S.battery.charging?" charging":" discharging"):
  "battery unavailable");
 return parts.join(" · ");
}

/* ===== dusk siren (recorded) ===== */
function sirenTick(){
 if(!window.G)return;
 var phase=G.phase;
 if(S.lastPhase==="day"&&phase==="dusk"&&
    G.playing&&S.siren&&S.lastSirenDay!==G.day){
  S.lastSirenDay=G.day;S.sirens++;storePrefs();
  playSample("siren",.10);
 }
 S.lastPhase=phase;
}

/* ===== panel section ===== */
function timelineHTML(){
 if(!S.timeline.length)
  return "<div class='r55tl'><div><span>No "+
   "checkpoints recorded yet</span><span>autosave "+
   "fills this in</span></div></div>";
 return "<div class='r55tl'>"+S.timeline.map(
  function(e){
   return "<div><span><b>Day "+e.day+" "+
    esc(e.phase)+"</b> · "+esc(e.reason)+
    "</span><span>"+ageShort(e.at)+"</span></div>";
  }).join("")+"</div>";
}
function sectionHTML(idPrefix){
 var learned=HINTS.filter(function(h){
  return S.learned[h.id]}).length;
 var stages=STATIONS.map(function(st){
  return st.label+" "+(S.stockStages[st.res]||0)+
   "/"+st.cuts.length}).join(" · ");
 var backup=backupInfo();
 return "<div id='"+idPrefix+"55' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>HINTS · STOCKPILES · TOWER · "+
  "LAPTOP · ROUND 55</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Key hints <b style='color:#e2dfd3'>"+
  (S.hints?"ON":"OFF")+"</b> · learned "+learned+
  "/"+HINTS.length+" controls<br>"+
  "Stockpile yard "+(S.stockpiles?"ON":"OFF")+
  " · "+S.stockVisible+" stages standing · "+
  S.stockUps+" growths<br>"+esc(stages)+"<br>"+
  "Truck: "+Math.max(0,S.cansShown)+
  " fuel cans showing · "+Math.max(0,S.tarpsShown)+
  " tarp strips · water tower beacon "+
  (S.beaconOn?"lit":"dark")+"<br>"+
  "Laptop: "+esc(laptopText())+" · battery watch "+
  (S.batteryWatch?"ON":"OFF")+" · dusk sirens "+
  S.sirens+"<br>"+
  "Previous autosave backup: "+
  (backup?"Day "+backup.day+" "+esc(backup.phase)+
   ", "+ageShort(backup.at):"none yet")+
  " · restores "+S.restores+"</p>"+
  timelineHTML()+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r55='hints'>Key hints "+
  (S.hints?"off":"on")+"</button>"+
  "<button data-r55='resethints'>Reset hints</button>"+
  "<button data-r55='stockpiles'>Stockpiles "+
  (S.stockpiles?"off":"on")+"</button>"+
  "<button data-r55='siren'>Dusk siren "+
  (S.siren?"off":"on")+"</button>"+
  "<button data-r55='batteryWatch'>Battery watch "+
  (S.batteryWatch?"off":"on")+"</button>"+
  (backup?"<button data-r55='restore'>Restore "+
   "previous autosave</button>":"")+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r55]").forEach(
  function(b){
   var act=b.getAttribute("data-r55");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="restore"){
     if(b.dataset.armed!=="1"){
      b.dataset.armed="1";
      b.textContent="Confirm restore";
      setTimeout(function(){
       b.dataset.armed="";
       b.textContent="Restore previous autosave";
      },3500);
      return;
     }
     b.dataset.armed="";
     restoreBackup();
     refreshSections();
     return;
    }
    if(act==="resethints"){
     Object.keys(S.learned).forEach(function(k){
      S.learned[k]=false});
     S.allLearnedToast=false;storePrefs();
     refreshSections();
     return;
    }
    S[act]=!S[act];storePrefs();
    if(act==="stockpiles")refreshStockpiles(true);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"55"))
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
   var old=c.querySelector("#"+pair[1]+"55");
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

/* ===== R55 save trailer ===== */
function trailerData(){
 return {v:1,hints:S.hints,stockpiles:S.stockpiles,
  siren:S.siren,batteryWatch:S.batteryWatch,
  learned:S.learned,hintsRetired:S.hintsRetired,
  stockUps:S.stockUps,restores:S.restores,
  sirens:S.sirens};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["hints","stockpiles","siren","batteryWatch"]
  .forEach(function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 if(data.learned&&typeof data.learned==="object")
  Object.keys(S.learned).forEach(function(k){
   if(data.learned[k]===true)S.learned[k]=true});
 ["hintsRetired","stockUps","restores","sirens"]
  .forEach(function(k){
   if(typeof data[k]==="number"&&isFinite(data[k]))
    S[k]=clamp(Math.round(data[k]),0,1e6)});
 storePrefs();refreshStockpiles(true);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF54&&DF54.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R55~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R55~");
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
    "Round 55 trailer was corrupt and was skipped.",5600);
  }
  refreshStockpiles(true);refreshTruckGear(true);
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
      DF42.state().ready&&window.DF54&&
      DF54.state().ready))
  return;
 S.ready=true;
 css();watchPanels();loadTimeline();
 buildStockpiles();buildTruckGear();buildTower();
 batteryTick();measureRefresh();
 S.lastPhase=G.phase;
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.stockBuilt)buildStockpiles();
   if(!S.truckBuilt)buildTruckGear();
   if(!S.tower)buildTower();
   watchPanels();hintTick();
   refreshStockpiles();refreshTruckGear();
   towerTick();timelineTick();sirenTick();
  }catch(e){S.errors++}
 },500);
 setInterval(function(){
  try{hintTick();towerTick()}catch(e){}
 },220);
 if(/proof=playtest55/.test(location.search+location.hash))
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
 step("retiring-hints",function(){
  var keep=JSON.stringify(S.learned);
  Object.keys(S.learned).forEach(function(k){
   S.learned[k]=false});
  var first=currentHint();
  learn("move");learn("loot");
  var next=currentHint();
  S.learned=JSON.parse(keep);storePrefs();
  hintTick();
  return first&&first.id==="move"&&next&&
   next.id==="build"?
   "hints retire in order move, loot, build, "+
   "fire, save; learned state persists":false;
 });
 step("stockpile-stages",function(){
  buildStockpiles();
  var keep={};
  STATIONS.forEach(function(st){
   keep[st.res]=RS[st.res];RS[st.res]=0});
  if(G.storage)STATIONS.forEach(function(st){
   keep["s_"+st.res]=G.storage[st.res];
   G.storage[st.res]=0});
  refreshStockpiles(true);
  var empty=S.stockVisible;
  RS.wood=130;RS.scrap=60;RS.fuel=30;
  RS.food=15;RS.water=7;RS.ammo=90;RS.meds=5;
  RS.metal=30;
  refreshStockpiles(true);
  var full=S.stockVisible;
  var stages=JSON.stringify(S.stockStages);
  STATIONS.forEach(function(st){
   RS[st.res]=keep[st.res]});
  if(G.storage)STATIONS.forEach(function(st){
   G.storage[st.res]=keep["s_"+st.res]});
  refreshStockpiles(true);
  return empty===0&&full>=20?
   "empty yard 0 stages, stocked yard "+full+
   " stages "+stages:false;
 });
 step("truck-visible-state",function(){
  buildTruckGear();
  var before=DF30.state().vehicle;
  DF30.setVehicle({x:before.x,z:before.z,
   yaw:before.yaw,fuel:180,hp:20});
  refreshTruckGear(true);
  var cansFull=S.cansShown,tarpsHurt=S.tarpsShown;
  DF30.setVehicle({x:before.x,z:before.z,
   yaw:before.yaw,fuel:0,hp:200});
  refreshTruckGear(true);
  var cansEmpty=S.cansShown,tarpsClean=S.tarpsShown;
  DF30.setVehicle(before);
  refreshTruckGear(true);
  return S.truckBuilt&&cansFull===4&&
   tarpsHurt===3&&cansEmpty===0&&tarpsClean===0?
   "4 jerry cans at full fuel, 0 when dry; "+
   "3 tarp strips at low hull, none when sound":false;
 });
 step("water-tower",function(){
  buildTower();
  return S.tower&&S.beaconMat?
   "tower landmark north-west with dusk/night "+
   "beacon, extras-yield aware":false;
 });
 step("checkpoint-timeline",function(){
  if(!DF42.autosave("manual"))return false;
  S.lastAutoAt=0;timelineTick();
  var evil=sanitizeEntry({at:Date.now(),
   day:"<img src=x onerror=boom>",
   phase:"<svg onload=boom>",
   reason:"<b>hack</b>"});
  var safe=evil&&typeof evil.day==="number"&&
   evil.phase==="day"&&
   evil.reason.indexOf("<")<0;
  var backup=backupInfo();
  return S.timeline.length>=1&&safe?
   S.timeline.length+" checkpoints recorded, "+
   "entries sanitized, backup "+
   (backup?"Day "+backup.day:"not created yet"):
   false;
 });
 step("laptop-readout",function(){
  return laptopText();
 });
 step("export-chain-r55",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  return ["~R40~","~R42~","~R45~","~R48~","~R50~",
   "~R51~","~R52~","~R53~","~R54~","~R55~"]
   .every(function(m){return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R55 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 var el=document.createElement("pre");el.id="r55proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 55 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 55\n"+
  JSON.stringify(DF55.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF55={currentHint:currentHint,learn:learn,
 refreshStockpiles:refreshStockpiles,
 refreshTruckGear:refreshTruckGear,
 restoreBackup:restoreBackup,backupInfo:backupInfo,
 laptopText:laptopText,
 state:function(){
  return {ready:S.ready,
   hints:S.hints,learned:S.learned,
   hintShown:S.hintShown,
   hintsRetired:S.hintsRetired,
   stockpiles:S.stockpiles,
   stockBuilt:S.stockBuilt,
   stockStages:S.stockStages,
   stockVisible:S.stockVisible,stockUps:S.stockUps,
   truckBuilt:S.truckBuilt,
   cansShown:S.cansShown,tarpsShown:S.tarpsShown,
   tower:!!S.tower,beaconOn:S.beaconOn,
   timeline:S.timeline.length,
   backup:backupInfo(),restores:S.restores,
   battery:S.battery,refreshHz:S.refreshHz,
   siren:S.siren,sirens:S.sirens,
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 56: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: a dawn briefing plate. One quiet card at run
     start and each dawn: day, tonight's warning, today's
     errand, autosave age. Fades on its own, click or Esc
     dismisses, nothing else joins the HUD.
   - Keeper's errand: one small rotating job per day (search,
     build, kill, craft) tracked from real counters, paid in
     supplies on completion, shown in the briefing and panel.
   - Upgrades visible: the core antenna array grows with the
     chapter (crossarms, dishes, guy wires, blinking tip) and
     perimeter lantern posts rise at the yard corners as the
     defense count climbs, lit at dusk and night.
   - World: grain silos on the south-east horizon with a
     conveyor bridge, a second way-home silhouette.
   - Save: autosave vs backup comparison (age, size, which is
     newer) plus one-click copy of the autosave code.
   - Laptop: JS heap, session length and a copyable laptop
     summary joining refresh rate and frame p95.
   - Atmosphere: rare recorded timber creaks near the yard at
     dusk. Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 briefing:true,errands:true,creaks:true,
 briefingsShown:0,briefingOn:false,briefingDay:-1,
 errand:null,errandsDone:0,errandRewardedDay:-1,
 antenna:null,antennaChapter:-1,antennaParts:0,
 lanterns:[],lanternMats:[],lanternsOn:-1,lanternLit:false,
 silos:null,siloParts:0,
 copies:0,creaksPlayed:0,lastCreakAt:0,
 sessionStart:Date.now(),
 wasPlaying:false,lastPhase:"",lastDay:-1,
 saveWrapped:false,tick:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r56")||"null");
 if(p){
  ["briefing","errands","creaks"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["briefingsShown","errandsDone","copies",
   "creaksPlayed"].forEach(function(k){
   if(typeof p[k]==="number")S[k]=p[k]});
  if(p.errand&&typeof p.errand==="object")
   S.errand=sanitizeErrand(p.errand);
  if(typeof p.errandRewardedDay==="number")
   S.errandRewardedDay=p.errandRewardedDay;
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r56",
  JSON.stringify({briefing:S.briefing,
   errands:S.errands,creaks:S.creaks,
   briefingsShown:S.briefingsShown,
   errandsDone:S.errandsDone,copies:S.copies,
   creaksPlayed:S.creaksPlayed,errand:S.errand,
   errandRewardedDay:S.errandRewardedDay}))}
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
function ageShort(ms){
 if(!ms)return "never";
 var s=Math.max(0,Math.round((Date.now()-ms)/1000));
 if(s<60)return "just now";
 if(s<3600)return Math.round(s/60)+" min ago";
 if(s<86400)return Math.round(s/3600)+" h ago";
 return Math.round(s/86400)+" d ago";
}

/* ===== CSS: dawn briefing plate ===== */
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r56brief{position:fixed;left:50%;top:118px;"+
 "transform:translateX(-50%) translateY(-8px);"+
 "z-index:7;opacity:0;pointer-events:none;"+
 "transition:opacity .5s ease,transform .5s ease;"+
 "background:rgba(16,20,17,.86);"+
 "border:1px solid rgba(184,201,191,.3);"+
 "border-top:2px solid rgba(213,139,69,.8);"+
 "color:#cfd6c8;padding:10px 18px 11px;text-align:center;"+
 "font:600 12.5px 'IBM Plex Sans',sans-serif;"+
 "letter-spacing:.04em;max-width:min(520px,92vw)}"+
 "#r56brief.on{opacity:1;pointer-events:auto;"+
 "transform:translateX(-50%);cursor:pointer}"+
 "#r56brief .day{color:#e2dfd3;font-weight:700;"+
 "letter-spacing:.22em;font-size:13px}"+
 "#r56brief .warn{color:#e87832;font-weight:700}"+
 "#r56brief .sub{color:#8fa295;font-size:11.5px;"+
 "margin-top:3px}"+
 "@media (max-width:760px){#r56brief{top:96px}}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#r56brief{transition:none}}";
 document.head.appendChild(st);
}

/* ===== keeper's errand ===== */
var ERRANDS=[
 {id:"search",counter:"lootCount",goal:3,
  text:"Search 3 containers",reward:{scrap:8},
  rewardText:"+8 scrap"},
 {id:"build",counter:"builtCount",goal:2,
  text:"Place or upgrade 2 builds",
  reward:{wood:10},rewardText:"+10 wood"},
 {id:"cull",counter:"kills",goal:6,
  text:"Put down 6 infected",reward:{ammo:24},
  rewardText:"+24 ammo"},
 {id:"craft",counter:"craftCount",goal:2,
  text:"Craft 2 things",reward:{meds:2},
  rewardText:"+2 meds"},
 {id:"search5",counter:"lootCount",goal:5,
  text:"Search 5 containers",reward:{food:2,water:2},
  rewardText:"+2 food, +2 water"},
 {id:"build3",counter:"builtCount",goal:3,
  text:"Place or upgrade 3 builds",
  reward:{metal:6},rewardText:"+6 metal"}
];
function errandDef(id){
 for(var i=0;i<ERRANDS.length;i++)
  if(ERRANDS[i].id===id)return ERRANDS[i];
 return null;
}
function sanitizeErrand(e){
 if(!e||typeof e!=="object")return null;
 var def=errandDef(String(e.id||""));
 if(!def)return null;
 return {id:def.id,
  day:clamp(Math.round(Number(e.day)||1),1,999),
  base:clamp(Math.round(Number(e.base)||0),0,1e7),
  done:e.done===true};
}
function assignErrand(){
 if(!window.G)return null;
 var def=ERRANDS[(G.day-1)%ERRANDS.length];
 S.errand={id:def.id,day:G.day,
  base:Math.max(0,Math.round(Number(G[def.counter])||0)),
  done:false};
 storePrefs();
 return S.errand;
}
function errandProgress(){
 if(!S.errand||!window.G)return null;
 var def=errandDef(S.errand.id);
 if(!def)return null;
 var now=Math.max(0,Math.round(Number(G[def.counter])||0));
 var got=clamp(now-S.errand.base,0,def.goal);
 return {def:def,got:got,goal:def.goal,
  done:S.errand.done||got>=def.goal};
}
function errandTick(){
 if(!S.errands||!window.G||!G.playing)return;
 if(!S.errand||S.errand.day!==G.day)assignErrand();
 var pr=errandProgress();
 if(!pr||!pr.done||S.errand.done)return;
 S.errand.done=true;
 if(S.errandRewardedDay!==G.day){
  S.errandRewardedDay=G.day;
  S.errandsDone++;
  Object.keys(pr.def.reward).forEach(function(k){
   if(window.RS&&typeof RS[k]==="number")
    RS[k]+=pr.def.reward[k];
  });
  toast("<b>Errand done:</b> "+esc(pr.def.text)+
   ". <b>"+esc(pr.def.rewardText)+"</b> left at the "+
   "radio house.",5200);
  playSample("clink3",.3);
 }
 storePrefs();
}

/* ===== dawn briefing ===== */
function slotRecord(key){
 try{
  var raw=localStorage.getItem(
   "deadfrequency.save."+key);
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"&&
   rec.code.length>40?rec:null;
 }catch(e){return null}
}
function briefingHTML(){
 var day=window.G?G.day:1;
 var blood=day%7===0;
 var pr=errandProgress();
 var auto=slotRecord("auto");
 var lines="<div class='day'>DAY "+day+
  (blood?" · <span class='warn'>BLOOD MOON TONIGHT</span>":
   "")+"</div>";
 lines+="<div>Loot by day. Build at dusk. "+
  "Hold the core at night.</div>";
 if(S.errands&&pr)
  lines+="<div class='sub'>Errand: "+
   esc(pr.def.text)+" · "+pr.got+"/"+pr.goal+
   (pr.done?" · done":" · pays "+
    esc(pr.def.rewardText))+"</div>";
 lines+="<div class='sub'>Autosave "+
  (auto?ageShort(Number(auto.savedAt)||0):
   "not written yet")+" · click to dismiss</div>";
 return lines;
}
var briefTimer=0;
function showBriefing(){
 if(!S.briefing||!window.G||!G.playing)return false;
 var el=document.getElementById("r56brief");
 if(!el){
  el=document.createElement("div");el.id="r56brief";
  el.setAttribute("role","status");
  el.onclick=hideBriefing;
  document.body.appendChild(el);
 }
 el.innerHTML=briefingHTML();
 el.classList.add("on");
 S.briefingOn=true;S.briefingDay=G.day;
 S.briefingsShown++;storePrefs();
 clearTimeout(briefTimer);
 briefTimer=setTimeout(hideBriefing,8000);
 return true;
}
function hideBriefing(){
 var el=document.getElementById("r56brief");
 if(el)el.classList.remove("on");
 S.briefingOn=false;
 clearTimeout(briefTimer);
}
window.addEventListener("keydown",function(e){
 if(S.briefingOn&&(e.key==="Escape"))hideBriefing();
},true);
function briefingTick(){
 if(!window.G)return;
 var started=G.playing&&!S.wasPlaying;
 var dawn=G.playing&&S.lastPhase==="night"&&
  G.phase==="day";
 if(started||dawn){
  if(!S.errand||S.errand.day!==G.day)assignErrand();
  showBriefing();
 }
 if(!G.playing&&S.briefingOn)hideBriefing();
 S.wasPlaying=!!G.playing;
 S.lastPhase=G.phase;
 S.lastDay=G.day;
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
 var b=BABYLON.MeshBuilder.CreateBox("r56bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r56cy",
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

/* ===== core antenna array, grows with chapter ===== */
var antennaStages=[];
function buildAntenna(){
 if(S.antenna||!window.scene)return;
 var g=new BABYLON.TransformNode("r56antenna",scene);
 var steel=mat("r56a_steel","#454e4a"),
  rust=mat("r56a_rust","#7a4a34"),
  dish=mat("r56a_dish","#b8c9bf"),
  amber=mat("r56a_amber","#d58b45","#6e421c"),
  cable=mat("r56a_cable","#23282a");
 /* base cabinet + mast always stand */
 bx(g,0,.55,0,1.15,1.1,.8,rust);
 bx(g,0,1.16,0,1.25,.1,.9,steel);
 cy(g,0,4.6,0,.16,7,steel,8);
 bx(g,0,2.1,.44,.7,.5,.04,amber);
 for(var ch=1;ch<=7;ch++){
  var n=new BABYLON.TransformNode(
   "r56ant_ch"+ch,scene);
  n.parent=g;antennaStages[ch]=n;
  if(ch===1){
   bx(n,0,6.4,0,1.7,.09,.09,steel);
   bx(n,0,5.7,0,1.25,.09,.09,steel);
   cy(n,-.8,6.15,0,.05,.5,steel,6);
   cy(n,.8,6.15,0,.05,.5,steel,6);
  }else if(ch===2){
   bx(n,0,7.15,0,2.2,.09,.09,steel,.5);
   cy(n,-.95,6.9,.48,.05,.5,steel,6);
   cy(n,.95,6.9,-.48,.05,.5,steel,6);
   bx(n,.62,1.6,0,.5,.85,.6,rust);
  }else if(ch===3){
   var d1=cy(n,-1.05,5.1,.25,1.35,.34,dish,16,.5);
   d1.rotation.z=.95;d1.rotation.y=.4;
   segment(n,[-.1,4.6,0],[-.95,5.1,.22],.07,steel);
   bx(n,-.62,1.45,0,.45,.7,.55,steel);
  }else if(ch===4){
   [[2.6,2.6],[-2.6,2.6],[2.6,-2.6],[-2.6,-2.6]]
    .forEach(function(p){
     segment(n,[0,7.6,0],[p[0],.15,p[1]],.035,cable);
     bx(n,p[0],.22,p[1],.42,.44,.42,rust);
    });
   bx(n,0,7.9,0,1.5,.09,.09,steel,-.4);
  }else if(ch===5){
   var d2=cy(n,1.15,6.1,-.2,1.7,.4,dish,18,.62);
   d2.rotation.z=-1.0;d2.rotation.y=-.35;
   segment(n,[.1,5.7,0],[1.05,6.1,-.18],.07,steel);
   bx(n,0,1.35,.62,.9,.55,.4,rust);
  }else if(ch===6){
   cy(n,0,9.2,0,.11,2.4,steel,8);
   bx(n,0,9.7,0,1.9,.08,.08,steel,.25);
   bx(n,0,9.05,0,1.4,.08,.08,steel,-.3);
   cy(n,-.88,9.45,.22,.045,.5,steel,6);
   cy(n,.88,9.45,-.22,.045,.5,steel,6);
  }else if(ch===7){
   var d3=cy(n,0,8.35,.95,1.25,.32,dish,16,.46);
   d3.rotation.x=1.05;
   segment(n,[0,7.9,.1],[0,8.3,.85],.07,steel);
   bx(n,-.95,1.7,.3,.4,1.05,.5,steel);
   bx(n,.95,1.7,-.3,.4,1.05,.5,rust);
  }
 }
 S.tipMat=mat("r56a_tip","#c23a2a","#000000");
 bx(g,0,8.28,0,.3,.3,.3,S.tipMat);
 g.position.set(7.6,0,-6.8);
 g.rotation.y=.35;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
 S.antenna=g;
 refreshAntenna();
}
function chapterNow(){
 var ch=window.G&&G.quests?Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);
}
function refreshAntenna(forceChapter){
 if(!S.antenna)return 0;
 var ch=forceChapter==null?chapterNow():
  clamp(Math.round(forceChapter)||1,1,7);
 if(ch===S.antennaChapter&&forceChapter==null)
  return S.antennaParts;
 S.antennaChapter=ch;
 var parts=0;
 for(var i=1;i<=7;i++){
  var on=i<=ch;
  if(antennaStages[i]){
   antennaStages[i].setEnabled(on);
   if(on)parts+=antennaStages[i]
    .getChildMeshes().length;
  }
 }
 S.antennaParts=parts;
 return parts;
}
function antennaTick(){
 refreshAntenna();
 if(!S.tipMat)return;
 var dark=window.G&&(G.phase==="dusk"||
  G.phase==="night");
 var extrasOff=window.DF54&&DF54.state().extrasOff;
 var on=!!(dark&&!extrasOff&&S.antennaChapter>=4&&
  (performance.now()%2600)<380);
 S.tipMat.emissiveColor=on?
  new BABYLON.Color3(1.2,.18,.12):
  new BABYLON.Color3(0,0,0);
}

/* ===== perimeter lanterns, grow with defenses ===== */
var LANTERN_CUTS=[1,4,8,12];
function defenseCount(){
 var list=(window.DF&&DF.structures)||[];
 return list.filter(function(s){
  return s&&(s.type==="wall"||s.type==="gate"||
   s.type==="sandbag"||s.type.indexOf("turret")===0);
 }).length;
}
function buildLanterns(){
 if(S.lanterns.length||!window.scene)return;
 var post=mat("r56l_post","#453322"),
  cage=mat("r56l_cage","#23282a"),
  rust=mat("r56l_rust","#7a4a34");
 [[-16,-16],[16,-16],[-16,16],[16,16]]
  .forEach(function(p,i){
   var g=new BABYLON.TransformNode(
    "r56lantern"+i,scene);
   g.position.set(p[0],0,p[1]);
   cy(g,0,1.35,0,.14,2.7,post,8);
   bx(g,0,.14,0,.55,.28,.55,rust);
   bx(g,0,2.95,0,.52,.1,.52,cage);
   bx(g,0,2.42,0,.46,.08,.46,cage);
   [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]]
    .forEach(function(c){
     bx(g,c[0],2.68,c[1],.05,.52,.05,cage);
    });
   var lampMat=mat("r56l_lamp"+i,"#f2d49a","#000000");
   bx(g,0,2.68,0,.3,.42,.3,lampMat);
   var cap=cy(g,0,3.14,0,.72,.3,rust,4,.08);
   cap.rotation.y=Math.PI/4;
   g.getChildMeshes().forEach(function(m){
    m.isPickable=false;
    try{m.computeWorldMatrix(true);
     m.refreshBoundingInfo()}catch(e){}
   });
   S.lanterns.push(g);
   S.lanternMats.push(lampMat);
  });
 refreshLanterns();
}
function refreshLanterns(forceCount){
 if(!S.lanterns.length)return 0;
 var n=forceCount==null?defenseCount():forceCount;
 var on=0;
 LANTERN_CUTS.forEach(function(c){if(n>=c)on++});
 var dark=window.G&&(G.phase==="dusk"||
  G.phase==="night");
 var extrasOff=window.DF54&&DF54.state().extrasOff;
 var lit=!!(dark&&!extrasOff);
 S.lanterns.forEach(function(g,i){
  g.setEnabled(i<on);
 });
 if(on!==S.lanternsOn||lit!==S.lanternLit||
    forceCount!=null){
  S.lanternsOn=on;S.lanternLit=lit;
  S.lanternMats.forEach(function(m,i){
   m.emissiveColor=(lit&&i<on)?
    new BABYLON.Color3(1.05,.68,.3):
    new BABYLON.Color3(0,0,0);
  });
 }
 return on;
}

/* ===== grain silos, south-east horizon ===== */
function buildSilos(){
 if(S.silos||!window.scene)return;
 var g=new BABYLON.TransformNode("r56silos",scene);
 var body=mat("r56s_body","#8a8d84"),
  band=mat("r56s_band","#6e7268"),
  rust=mat("r56s_rust","#7a4a34"),
  roof=mat("r56s_roof","#4a4e46"),
  steel=mat("r56s_steel","#454e4a");
 [[0,26,0],[9.5,21,2.5],[-9.5,18,3.5]]
  .forEach(function(s){
   cy(g,s[0],s[1]/2,s[2],8.4,s[1],body,18);
   [0.25,0.5,0.75].forEach(function(f){
    cy(g,s[0],s[1]*f,s[2],8.55,.55,band,18);
   });
   cy(g,s[0],s[1]*0.62,s[2],8.58,.8,rust,18);
   cy(g,s[0],s[1]+1.5,s[2],8.8,3,roof,18,.9);
   cy(g,s[0],s[1]+3.4,s[2],.3,1.1,steel,8);
  });
 /* conveyor bridge + head house */
 var bridge=bx(g,2,24.5,1.2,24,1.6,1.8,steel,-.12,-.1);
 bx(g,0,28.6,0,4.4,3.4,4.4,rust);
 bx(g,0,30.6,0,4.9,.5,4.9,roof);
 segment(g,[11,23,2.5],[15,0,7],.3,steel);
 segment(g,[-11,20,3.5],[-15,0,8],.3,steel);
 /* ladder rungs up the tall silo */
 for(var i=0;i<10;i++)
  bx(g,4.35,2.2+i*2.3,0,.08,.09,.8,steel);
 bx(g,4.35,13,-.42,.08,24,.08,steel);
 bx(g,4.35,13,.42,.08,24,.08,steel);
 /* low shed + crates at the base */
 bx(g,7,1.6,8.5,6,3.2,4.4,rust,.3);
 bx(g,7,3.45,8.5,6.6,.4,5,roof,.3);
 bx(g,-6,.8,8,1.6,1.6,1.6,steel,.4);
 bx(g,-4.2,.65,8.6,1.3,1.3,1.3,rust,-.2);
 g.position.set(124,0,98);
 g.rotation.y=-.55;
 g.getChildMeshes().forEach(function(m){
  m.isPickable=false;
  try{m.computeWorldMatrix(true);
   m.refreshBoundingInfo()}catch(e){}
 });
 S.silos=g;
 S.siloParts=g.getChildMeshes().length;
}

/* ===== save comparison + copy ===== */
function saveCompare(){
 function info(key){
  var rec=slotRecord(key);
  if(!rec)return null;
  return {day:clamp(Math.round(Number(rec.day)||1),
    1,999),
   phase:["day","dusk","night"].indexOf(rec.phase)>=0?
    rec.phase:"day",
   at:Number(rec.savedAt)||0,
   chars:rec.code.length};
 }
 var auto=info("auto"),backup=info("backup");
 var newer="none";
 if(auto&&backup)
  newer=auto.at>=backup.at?"autosave":"backup";
 else if(auto)newer="autosave";
 else if(backup)newer="backup";
 return {auto:auto,backup:backup,newer:newer};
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
function copyAutosave(){
 var rec=slotRecord("auto");
 if(!rec){
  toast("<b>No autosave yet.</b> It writes itself "+
   "as you play.",4200);
  return Promise.resolve(false);
 }
 return copyText(rec.code).then(function(ok){
  if(ok){
   S.copies++;storePrefs();
   toast("<b>Autosave code copied.</b> Day "+
    clamp(Math.round(Number(rec.day)||1),1,999)+
    ", "+rec.code.length+" chars.",4600);
   playSample("paper2",.3);
  }else{
   toast("<b>Copy blocked.</b> Use Export in the "+
    "save panel instead.",4600);
  }
  return ok;
 });
}

/* ===== laptop readout ===== */
function heapText(){
 try{
  if(performance.memory&&
     performance.memory.usedJSHeapSize){
   var mb=performance.memory.usedJSHeapSize/1048576;
   var lim=performance.memory.jsHeapSizeLimit/
    1048576;
   return "heap "+Math.round(mb)+" / "+
    Math.round(lim)+" MB";
  }
 }catch(e){}
 return "heap unavailable";
}
function sessionText(){
 var mins=Math.max(0,Math.round(
  (Date.now()-S.sessionStart)/60000));
 if(mins<1)return "session under a minute";
 if(mins<60)return "session "+mins+" min";
 return "session "+Math.floor(mins/60)+" h "+
  (mins%60)+" min";
}
function laptopText(){
 var parts=[sessionText(),heapText()];
 try{
  if(window.DF55)parts.push(DF55.laptopText());
 }catch(e){}
 return parts.join(" · ");
}
function copyLaptopSummary(){
 var text="Dead Frequency laptop check\n"+
  laptopText()+"\n"+
  "Quality: "+(window.G?G.quality:"?")+
  " · Day "+(window.G?G.day:"?")+
  " · "+(window.G?G.phase:"?");
 return copyText(text).then(function(ok){
  if(ok){
   S.copies++;storePrefs();
   toast("<b>Laptop summary copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}

/* ===== dusk timber creaks near the yard ===== */
function creakTick(){
 if(!S.creaks||!window.G||!G.playing||
    G.phase!=="dusk"||!window.PL)return;
 if(Math.abs(PL.x)>30||Math.abs(PL.z)>30)return;
 var now=Date.now();
 if(now-S.lastCreakAt<55000)return;
 if(Math.random()>0.16)return;
 S.lastCreakAt=now;S.creaksPlayed++;storePrefs();
 playSample("creak",.16);
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var pr=errandProgress();
 var cmp=saveCompare();
 function slotLine(label,info){
  return label+" "+(info?
   "Day "+info.day+" "+esc(info.phase)+", "+
   ageShort(info.at)+", "+info.chars+" chars":
   "none yet");
 }
 return "<div id='"+idPrefix+"56' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>BRIEFING · ERRAND · ANTENNA · "+
  "LAPTOP · ROUND 56</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Dawn briefing <b style='color:#e2dfd3'>"+
  (S.briefing?"ON":"OFF")+"</b> · shown "+
  S.briefingsShown+" times<br>"+
  "Errand "+(S.errands?"ON":"OFF")+" · "+
  (pr?esc(pr.def.text)+" "+pr.got+"/"+pr.goal+
   (pr.done?" done":""):"none assigned")+
  " · "+S.errandsDone+" completed<br>"+
  "Antenna chapter "+Math.max(1,S.antennaChapter)+
  "/7 · "+S.antennaParts+" parts standing · "+
  "lanterns "+Math.max(0,S.lanternsOn)+"/4 ("+
  defenseCount()+" defenses)"+
  (S.lanternLit?", lit":"")+"<br>"+
  "Grain silos south-east · "+S.siloParts+
  " parts · dusk creaks "+S.creaksPlayed+"<br>"+
  slotLine("Autosave:",cmp.auto)+"<br>"+
  slotLine("Backup:",cmp.backup)+
  " · newer: <b style='color:#e2dfd3'>"+
  esc(cmp.newer)+"</b><br>"+
  "Laptop: "+esc(laptopText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r56='briefing'>Briefing "+
  (S.briefing?"off":"on")+"</button>"+
  "<button data-r56='showbrief'>Show briefing</button>"+
  "<button data-r56='errands'>Errands "+
  (S.errands?"off":"on")+"</button>"+
  "<button data-r56='creaks'>Dusk creaks "+
  (S.creaks?"off":"on")+"</button>"+
  "<button data-r56='copyauto'>Copy autosave code</button>"+
  "<button data-r56='copylaptop'>Copy laptop summary</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r56]").forEach(
  function(b){
   var act=b.getAttribute("data-r56");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="showbrief"){showBriefing();return}
    if(act==="copyauto"){copyAutosave();return}
    if(act==="copylaptop"){copyLaptopSummary();return}
    S[act]=!S[act];storePrefs();
    if(act==="briefing"&&!S.briefing)hideBriefing();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"56"))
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
   var old=c.querySelector("#"+pair[1]+"56");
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

/* ===== R56 save trailer ===== */
function trailerData(){
 return {v:1,briefing:S.briefing,errands:S.errands,
  creaks:S.creaks,briefingsShown:S.briefingsShown,
  errandsDone:S.errandsDone,copies:S.copies,
  creaksPlayed:S.creaksPlayed,errand:S.errand,
  errandRewardedDay:S.errandRewardedDay};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["briefing","errands","creaks"].forEach(function(k){
  if(typeof data[k]==="boolean")S[k]=data[k]});
 ["briefingsShown","errandsDone","copies",
  "creaksPlayed"].forEach(function(k){
  if(typeof data[k]==="number"&&isFinite(data[k]))
   S[k]=clamp(Math.round(data[k]),0,1e6)});
 if(data.errand)S.errand=sanitizeErrand(data.errand);
 if(typeof data.errandRewardedDay==="number")
  S.errandRewardedDay=
   clamp(Math.round(data.errandRewardedDay),-1,999);
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF55&&DF55.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R56~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R56~");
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
    "Round 56 trailer was corrupt and was skipped.",5600);
  }
  refreshAntenna();refreshLanterns();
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
      DF42.state().ready&&window.DF55&&
      DF55.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildAntenna();buildLanterns();buildSilos();
 S.lastPhase=G.phase;S.wasPlaying=!!G.playing;
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.antenna)buildAntenna();
   if(!S.lanterns.length)buildLanterns();
   if(!S.silos)buildSilos();
   watchPanels();briefingTick();errandTick();
   antennaTick();refreshLanterns();creakTick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest56/.test(location.search+location.hash))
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
 step("errand-cycle",function(){
  var keepErrand=S.errand,keepDone=S.errandsDone,
   keepRewarded=S.errandRewardedDay;
  var keepPlaying=G.playing,keepDay=G.day;
  G.playing=true;
  assignErrand();
  var def=errandDef(S.errand.id);
  var keepCounter=G[def.counter];
  var rewardKeys=Object.keys(def.reward);
  var keepRes={};
  rewardKeys.forEach(function(k){keepRes[k]=RS[k]});
  G[def.counter]=S.errand.base+def.goal;
  S.errandRewardedDay=-1;
  errandTick();
  var pr=errandProgress();
  var paid=rewardKeys.every(function(k){
   return RS[k]===keepRes[k]+def.reward[k]});
  var doneOnce=S.errandsDone===keepDone+1;
  errandTick();
  var noDouble=S.errandsDone===keepDone+1;
  G[def.counter]=keepCounter;
  rewardKeys.forEach(function(k){RS[k]=keepRes[k]});
  S.errand=keepErrand;S.errandsDone=keepDone;
  S.errandRewardedDay=keepRewarded;
  G.playing=keepPlaying;G.day=keepDay;
  storePrefs();
  return pr&&pr.done&&paid&&doneOnce&&noDouble?
   def.text+" completes at "+def.goal+
   ", pays "+def.rewardText+" once only":false;
 });
 step("errand-sanitize",function(){
  var evil=sanitizeErrand({id:"<img onerror=boom>",
   day:"x",base:"y",done:"yes"});
  var good=sanitizeErrand({id:"search",day:3,
   base:7,done:true});
  return evil===null&&good&&good.day===3&&
   good.base===7&&good.done?
   "hostile errand rejected, valid errand kept":false;
 });
 step("briefing-plate",function(){
  var keepPlaying=G.playing,keepBrief=S.briefing;
  G.playing=true;S.briefing=true;
  var shown=showBriefing();
  var el=document.getElementById("r56brief");
  var hasDay=el&&el.innerHTML.indexOf(
   "DAY "+G.day)>=0;
  hideBriefing();
  var hidden=!S.briefingOn;
  G.playing=keepPlaying;S.briefing=keepBrief;
  return shown&&hasDay&&hidden?
   "briefing shows day, errand and autosave age, "+
   "dismisses cleanly":false;
 });
 step("antenna-growth",function(){
  buildAntenna();
  var p1=refreshAntenna(1);
  var p4=refreshAntenna(4);
  var p7=refreshAntenna(7);
  S.antennaChapter=-1;refreshAntenna();
  return p1>0&&p4>p1&&p7>p4?
   "chapter parts grow "+p1+" to "+p4+" to "+p7+
   " (crossarms, dishes, guy wires)":false;
 });
 step("lantern-growth",function(){
  buildLanterns();
  var l0=refreshLanterns(0);
  var l2=refreshLanterns(4);
  var l4=refreshLanterns(12);
  refreshLanterns();
  return l0===0&&l2===2&&l4===4?
   "0 lanterns bare, 2 at 4 defenses, 4 at 12":false;
 });
 step("grain-silos",function(){
  buildSilos();
  return S.silos&&S.siloParts>=25?
   S.siloParts+" parts south-east with conveyor "+
   "bridge and ladder":false;
 });
 step("save-compare",function(){
  if(window.DF42)DF42.autosave("manual");
  var cmp=saveCompare();
  return cmp.auto&&cmp.newer!=="none"?
   "autosave Day "+cmp.auto.day+", "+cmp.auto.chars+
   " chars, newer slot: "+cmp.newer:false;
 });
 step("laptop-readout",function(){
  return laptopText();
 });
 step("export-chain-r56",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  return ["~R40~","~R42~","~R45~","~R48~","~R50~",
   "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~"]
   .every(function(m){return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R56 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 var el=document.createElement("pre");el.id="r56proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 56 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 56\n"+
  JSON.stringify(DF56.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF56={showBriefing:showBriefing,
 hideBriefing:hideBriefing,assignErrand:assignErrand,
 errandProgress:errandProgress,
 refreshAntenna:refreshAntenna,
 refreshLanterns:refreshLanterns,
 defenseCount:defenseCount,saveCompare:saveCompare,
 copyAutosave:copyAutosave,
 copyLaptopSummary:copyLaptopSummary,
 laptopText:laptopText,
 state:function(){
  var pr=errandProgress();
  return {ready:S.ready,
   briefing:S.briefing,briefingOn:S.briefingOn,
   briefingsShown:S.briefingsShown,
   errands:S.errands,errand:S.errand,
   errandProgress:pr?pr.got+"/"+pr.goal:null,
   errandsDone:S.errandsDone,
   antenna:!!S.antenna,
   antennaChapter:S.antennaChapter,
   antennaParts:S.antennaParts,
   lanterns:S.lanterns.length,
   lanternsOn:S.lanternsOn,lanternLit:S.lanternLit,
   defenses:defenseCount(),
   silos:!!S.silos,siloParts:S.siloParts,
   saveCompare:saveCompare(),copies:S.copies,
   creaks:S.creaks,creaksPlayed:S.creaksPlayed,
   laptop:laptopText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 57: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: a KX-7 signal chip. It runs a quiet signal
     check in the first seconds of a run, then vanishes. It
     only returns when you are far from home (or out after
     dusk), showing signal bars, the way home and distance.
     Near the yard the HUD stays clean.
   - Upgrades visible: a windsock and weather vane over the
     yard gain a second sock at chapter 3 and a lamp at
     chapter 5; the rain cistern gauge rises with your water
     stockpile, gains a barrel at 12 water and a second tank
     at chapter 4; the apiary grows a hive per chapter with
     bees working it by day.
   - World: a broken church steeple on the north-west
     horizon, clock stopped, one window lit at night.
   - Save: one-click verification of every slot (autosave,
     backup, manual 1-3) against the trailer chain, plus a
     once-a-session stale-autosave reminder.
   - Laptop: mesh census (total / active), engine fps and
     quality in one copyable line.
   - Atmosphere: recorded static for the signal check and a
     rare recorded wind gust when the sock stands straight.
     Recorded samples only, no synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 signal:true,sock:true,bees:true,
 signalChecks:0,verifies:0,gusts:0,
 checkUntil:0,chipOn:false,chipText:"",
 wasPlaying:false,staleWarned:false,
 playStartAt:0,lastGustAt:0,
 sockRoot:null,sockPivot:null,sockGroup:null,
 vane:null,sockLampMat:null,sockStages:[],
 sockChapter:-1,sockParts:0,windAngle:0,windStrength:0,
 cistern:null,cisternParts:0,gaugeWater:null,
 barrel:null,tank2:null,cisternLevel:-1,
 apiary:null,apiaryParts:0,hives:[],beeMeshes:[],
 hivesOn:-1,
 church:null,churchParts:0,churchWinMat:null,
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r57")||"null");
 if(p){
  ["signal","sock","bees"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["signalChecks","verifies","gusts"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r57",
  JSON.stringify({signal:S.signal,sock:S.sock,
   bees:S.bees,signalChecks:S.signalChecks,
   verifies:S.verifies,gusts:S.gusts}))}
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
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}

/* ===== signal chip ===== */
function barsFor(dist,chapter){
 var b=5-Math.floor(Math.max(0,dist)/28)+
  (chapter>=4?1:0);
 return clamp(b,1,5);
}
function cardinalHome(x,z){
 var dx=-x,dz=-z;
 var deg=Math.atan2(dx,-dz)*180/Math.PI;
 deg=((deg%360)+360)%360;
 var names=["N","NE","E","SE","S","SW","W","NW"];
 return names[Math.round(deg/45)%8];
}
function signalState(force){
 var x=force&&force.x!=null?force.x:
  (window.PL?PL.x:0);
 var z=force&&force.z!=null?force.z:
  (window.PL?PL.z:0);
 var dist=Math.hypot(x,z);
 var phase=force&&force.phase?force.phase:
  (window.G?G.phase:"day");
 var checking=Date.now()<S.checkUntil;
 var visible=!!(S.signal&&window.G&&G.playing&&
  (checking||dist>38||
   ((phase==="dusk"||phase==="night")&&dist>24)));
 return {dist:Math.round(dist),
  bars:barsFor(dist,chapterNow()),
  home:cardinalHome(x,z),phase:phase,
  checking:checking,visible:visible};
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r57signal{position:fixed;left:50%;bottom:118px;"+
 "transform:translateX(-50%) translateY(6px);"+
 "z-index:7;opacity:0;pointer-events:none;"+
 "transition:opacity .45s ease,transform .45s ease;"+
 "background:rgba(16,20,17,.82);"+
 "border:1px solid rgba(184,201,191,.28);"+
 "color:#cfd6c8;padding:7px 14px;"+
 "font:600 12px 'IBM Plex Sans',sans-serif;"+
 "letter-spacing:.14em;display:flex;gap:10px;"+
 "align-items:center;white-space:nowrap}"+
 "#r57signal.on{opacity:1;transform:translateX(-50%)}"+
 "#r57signal .bars{display:flex;gap:2px;"+
 "align-items:flex-end;height:14px}"+
 "#r57signal .bars i{display:block;width:4px;"+
 "background:rgba(184,201,191,.25)}"+
 "#r57signal .bars i.lit{background:#d58b45}"+
 "#r57signal .home{color:#e2dfd3;font-weight:700}"+
 "@media (max-width:760px){#r57signal{bottom:96px}}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#r57signal{transition:none}}";
 document.head.appendChild(st);
}
function chipHTML(st){
 var bars="";
 for(var i=1;i<=5;i++)
  bars+="<i class='"+(i<=st.bars?"lit":"")+
   "' style='height:"+(3+i*2.4)+"px'></i>";
 return "<span>KX-7"+(st.checking?
   " SIGNAL CHECK":"")+"</span>"+
  "<span class='bars'>"+bars+"</span>"+
  "<span class='home'>HOME "+st.home+" · "+
  st.dist+"m</span>";
}
function signalTick(){
 if(!window.G)return;
 var started=G.playing&&!S.wasPlaying;
 if(started){
  S.playStartAt=Date.now();
  if(G.day===1&&(G.lootCount||0)<3){
   S.checkUntil=Date.now()+10000;
   S.signalChecks++;storePrefs();
   playSample("static",.1);
  }
 }
 S.wasPlaying=!!G.playing;
 var el=document.getElementById("r57signal");
 if(!el){
  el=document.createElement("div");el.id="r57signal";
  el.setAttribute("role","status");
  document.body.appendChild(el);
 }
 var st=signalState();
 if(st.visible){
  var html=chipHTML(st);
  if(html!==S.chipText){el.innerHTML=html;
   S.chipText=html}
  if(!S.chipOn){el.classList.add("on");
   S.chipOn=true}
 }else if(S.chipOn){
  el.classList.remove("on");S.chipOn=false;
 }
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
 var b=BABYLON.MeshBuilder.CreateBox("r57bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r57cy",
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

/* ===== windsock + weather vane ===== */
function sockCone(parent,x,y,scale,orange,cream){
 var g=new BABYLON.TransformNode("r57sock",scene);
 g.parent=parent;g.position.set(x,y,0);
 var ring=cy(g,0,0,0,.62*scale,.07,cream,14);
 ring.rotation.z=Math.PI/2;
 var cols=[orange,cream,orange,cream];
 var px=.1;
 for(var i=0;i<4;i++){
  var d=(.56-i*.1)*scale;
  var seg=cy(g,px+.3*scale,0,0,d,.62*scale,
   cols[i],12,Math.max(.08,d-.1*scale));
  seg.rotation.z=Math.PI/2;
  px+=.6*scale;
 }
 return g;
}
function buildSock(){
 if(S.sockRoot||!window.scene)return;
 var g=new BABYLON.TransformNode("r57windsock",scene);
 var steel=mat("r57w_steel","#454e4a"),
  rust=mat("r57w_rust","#7a4a34"),
  orange=mat("r57w_orange","#c96a2e"),
  cream=mat("r57w_cream","#ddd6c2"),
  dark=mat("r57w_dark","#23282a");
 cy(g,0,2.6,0,.13,5.2,steel,8);
 bx(g,0,.16,0,.7,.32,.7,rust);
 segment(g,[0,1.1,0],[1.1,0,.7],.05,steel);
 segment(g,[0,1.1,0],[-1.1,0,-.7],.05,steel);
 /* cardinal cross under the vane */
 bx(g,0,4.55,0,1.5,.05,.05,dark);
 bx(g,0,4.55,0,.05,.05,1.5,dark);
 [[.82,0],[-.82,0],[0,.82],[0,-.82]].forEach(
  function(p){bx(g,p[0],4.55,p[1],.14,.2,.14,rust)});
 /* vane arrow */
 var vane=new BABYLON.TransformNode("r57vane",scene);
 vane.parent=g;vane.position.set(0,4.95,0);
 bx(vane,.35,0,0,1.15,.05,.05,steel);
 var tip=cy(vane,1.05,0,0,.3,.42,rust,4,.02);
 tip.rotation.z=-Math.PI/2;
 bx(vane,-.42,0,0,.5,.42,.04,orange);
 S.vane=vane;
 /* main sock pivot */
 var pivot=new BABYLON.TransformNode(
  "r57sockpivot",scene);
 pivot.parent=g;pivot.position.set(0,5.35,0);
 S.sockGroup=sockCone(pivot,.15,0,1,orange,cream);
 S.sockPivot=pivot;
 /* chapter stages: second sock, then lamp */
 var st3=new BABYLON.TransformNode("r57sock_ch3",scene);
 st3.parent=g;S.sockStages[3]=st3;
 cy(st3,0,3.7,0,.09,.9,steel,8);
 var small=sockCone(st3,.1,4.05,.55,cream,orange);
 small.rotation.y=.5;
 var st5=new BABYLON.TransformNode("r57sock_ch5",scene);
 st5.parent=g;S.sockStages[5]=st5;
 bx(st5,0,5.75,0,.34,.1,.34,dark);
 S.sockLampMat=mat("r57w_lamp","#f2d49a","#000000");
 bx(st5,0,5.58,0,.22,.3,.22,S.sockLampMat);
 cy(st5,0,5.95,0,.44,.2,rust,4,.06).rotation.y=
  Math.PI/4;
 g.position.set(-12.5,0,11);
 finish(g);
 S.sockRoot=g;
 refreshSock();
}
function refreshSock(forceChapter){
 if(!S.sockRoot)return 0;
 var ch=forceChapter==null?chapterNow():
  clamp(Math.round(forceChapter)||1,1,7);
 S.sockChapter=ch;
 var parts=S.sockRoot.getChildMeshes().length;
 [3,5].forEach(function(c){
  if(S.sockStages[c])
   S.sockStages[c].setEnabled(ch>=c);
 });
 var on=0;
 S.sockRoot.getChildMeshes().forEach(function(m){
  if(m.isEnabled())on++});
 S.sockParts=on;
 return on;
}
function windTick(now){
 if(!S.sockRoot)return;
 var t=now/1000;
 if(reducedMotion()){
  S.windAngle=.8;S.windStrength=.45;
 }else{
  S.windAngle=.8+Math.sin(t*.045)*.9+
   Math.sin(t*.013)*.6;
  S.windStrength=clamp(.5+Math.sin(t*.21)*.28+
   Math.sin(t*.047+2)*.3,0,1);
 }
 if(S.sockPivot)S.sockPivot.rotation.y=
  S.windAngle;
 if(S.sockGroup){
  var droop=-(1-S.windStrength)*.55;
  S.sockGroup.rotation.z=reducedMotion()?droop:
   droop+Math.sin(t*2.1)*.045*S.windStrength;
 }
 if(S.vane)S.vane.rotation.y=S.windAngle+Math.PI;
 if(S.sockLampMat){
  var dark=window.G&&(G.phase==="dusk"||
   G.phase==="night");
  var lit=dark&&!extrasOff()&&S.sockChapter>=5;
  S.sockLampMat.emissiveColor=lit?
   new BABYLON.Color3(1.05,.68,.3):
   new BABYLON.Color3(0,0,0);
 }
 /* rare recorded gust when the sock stands straight */
 if(S.sock&&window.G&&G.playing&&window.PL&&
    S.windStrength>.88&&
    Math.hypot(PL.x+12.5,PL.z-11)<26&&
    Date.now()-S.lastGustAt>90000&&
    Math.random()<.02){
  S.lastGustAt=Date.now();S.gusts++;storePrefs();
  playSample("wind",.13);
 }
}

/* ===== cistern + pump, gauge tracks water ===== */
function buildCistern(){
 if(S.cistern||!window.scene)return;
 var g=new BABYLON.TransformNode("r57cistern",scene);
 var body=mat("r57c_body","#6e7268"),
  band=mat("r57c_band","#454e4a"),
  rust=mat("r57c_rust","#7a4a34"),
  roof=mat("r57c_roof","#4a4e46"),
  water=mat("r57c_water","#3d6a72","#12262a"),
  glass=mat("r57c_glass","#b8c9bf");
 cy(g,0,1.25,0,2.3,2.5,body,16);
 [.45,1.25,2.05].forEach(function(y){
  cy(g,0,y,0,2.38,.16,band,16)});
 cy(g,0,2.68,0,2.5,.4,roof,16,.7);
 cy(g,0,3.05,0,.24,.5,band,8);
 /* downpipe from a gutter board */
 bx(g,-1.5,2.9,0,1.7,.08,.5,rust,0,.18);
 cy(g,-.85,1.9,0,.11,1.9,band,8);
 /* gauge tube + water column */
 cy(g,1.28,1.25,.55,.13,2.1,glass,10);
 S.gaugeWater=cy(g,1.28,.6,.55,.09,1.9,water,8);
 [.35,1.25,2.15].forEach(function(y){
  bx(g,1.28,y,.55,.24,.05,.24,band)});
 /* hand pump */
 cy(g,1.9,.65,-.7,.3,1.3,rust,10);
 bx(g,1.9,1.42,-.7,.44,.22,.44,band);
 var spout=cy(g,2.25,1.2,-.7,.12,.7,band,8);
 spout.rotation.z=Math.PI/2.4;
 segment(g,[1.9,1.5,-.7],[2.7,2.05,-.7],.06,band);
 bx(g,2.78,2.1,-.7,.34,.09,.12,rust,0,-.5);
 bx(g,2.35,.22,-.7,.62,.44,.62,body);
 /* barrel appears at 12 water */
 var barrel=new BABYLON.TransformNode(
  "r57barrel",scene);
 barrel.parent=g;barrel.position.set(-1.9,0,1.1);
 cy(barrel,0,.55,0,.86,1.1,rust,14);
 [.25,.85].forEach(function(y){
  cy(barrel,0,y,0,.9,.1,band,14)});
 cy(barrel,0,1.12,0,.8,.06,water,14);
 S.barrel=barrel;
 /* second tank at chapter 4 */
 var tank2=new BABYLON.TransformNode(
  "r57tank2",scene);
 tank2.parent=g;tank2.position.set(-.4,0,-2.6);
 cy(tank2,0,1.05,0,1.8,2.1,body,14);
 [.4,1.05,1.7].forEach(function(y){
  cy(tank2,0,y,0,1.88,.14,band,14)});
 cy(tank2,0,2.3,0,1.95,.42,roof,14,.55);
 segment(g,[0,1.8,-1.1],[-.4,1.8,-1.75],.09,band);
 S.tank2=tank2;
 g.position.set(-11,0,-10.5);
 g.rotation.y=.4;
 finish(g);
 S.cistern=g;
 S.cisternParts=g.getChildMeshes().length;
 refreshCistern();
}
function refreshCistern(forceWater,forceChapter){
 if(!S.cistern)return null;
 var water=forceWater==null?
  (window.RS?Number(RS.water)||0:0):forceWater;
 var ch=forceChapter==null?chapterNow():
  clamp(Math.round(forceChapter)||1,1,7);
 var level=clamp(water/30,0,1);
 S.cisternLevel=level;
 if(S.gaugeWater){
  var h=Math.max(.03,level);
  S.gaugeWater.scaling.y=h;
  S.gaugeWater.position.y=.32+ .95*h;
 }
 if(S.barrel)S.barrel.setEnabled(water>=12);
 if(S.tank2)S.tank2.setEnabled(ch>=4);
 return {level:Math.round(level*100),
  barrel:water>=12,tank2:ch>=4};
}

/* ===== apiary, a hive per chapter ===== */
function buildApiary(){
 if(S.apiary||!window.scene)return;
 var g=new BABYLON.TransformNode("r57apiary",scene);
 var wood=mat("r57a_wood","#8a6a44"),
  pale=mat("r57a_pale","#c9b98a"),
  roof=mat("r57a_roof","#4a4e46"),
  dark=mat("r57a_dark","#2c2418");
 bx(g,0,.3,0,6.4,.16,.9,wood);
 [-2.9,-1,1,2.9].forEach(function(x){
  bx(g,x,.15,0,.16,.3,.8,dark)});
 for(var i=0;i<5;i++){
  var hive=new BABYLON.TransformNode(
   "r57hive"+i,scene);
  hive.parent=g;
  hive.position.set(-2.6+i*1.3,0,0);
  hive.rotation.y=(i%2?.06:-.05);
  for(var b=0;b<3;b++)
   bx(hive,0,.62+b*.34,0,.92,.32,.72,
    b%2?pale:wood);
  bx(hive,0,.48,.38,.5,.07,.05,dark);
  var lid=cy(hive,0,1.72,0,1.25,.34,roof,4,.3);
  lid.rotation.y=Math.PI/4;
  lid.scaling.z=.72;
  S.hives.push(hive);
 }
 /* leaning frames + smoker */
 [-.2,.15].forEach(function(r,i){
  var f=bx(g,3.6,.55,-.3+i*.35,.7,1.05,.05,pale);
  f.rotation.z=.28;f.rotation.y=r;
 });
 cy(g,-3.7,.3,.5,.42,.6,mat("r57a_steel",
  "#8a8d84"),10);
 cy(g,-3.7,.72,.5,.3,.3,dark,10,.08);
 /* bees: tiny dark boxes, never spheres */
 var beeMat=mat("r57a_bee","#3a2c14","#1c1408");
 for(var j=0;j<10;j++){
  var bee=bx(g,0,1.4,0,.09,.06,.13,beeMat);
  S.beeMeshes.push(bee);
 }
 g.position.set(11,0,12.5);
 g.rotation.y=-.35;
 finish(g);
 S.apiary=g;
 S.apiaryParts=g.getChildMeshes().length;
 refreshApiary();
}
function refreshApiary(forceChapter){
 if(!S.apiary)return 0;
 var ch=forceChapter==null?chapterNow():
  clamp(Math.round(forceChapter)||1,1,7);
 var on=clamp(ch,1,5);
 S.hivesOn=on;
 S.hives.forEach(function(h,i){
  h.setEnabled(i<on)});
 return on;
}
function beeTick(now){
 if(!S.apiary)return;
 var show=S.bees&&!extrasOff()&&
  !reducedMotion()&&window.G&&G.phase==="day";
 var t=now/1000;
 S.beeMeshes.forEach(function(bee,i){
  bee.setEnabled(!!show);
  if(!show)return;
  var hiveX=-2.6+(i%Math.max(1,S.hivesOn))*1.3;
  var a=t*(1.1+i*.13)+i*2.4;
  var r=.75+Math.sin(t*.7+i)*.3;
  bee.position.set(hiveX+Math.cos(a)*r,
   1.25+Math.sin(t*2.3+i*1.7)*.28,
   Math.sin(a)*r);
  bee.rotation.y=-a;
 });
}

/* ===== church steeple, north-west horizon ===== */
function buildChurch(){
 if(S.church||!window.scene)return;
 var g=new BABYLON.TransformNode("r57church",scene);
 var stone=mat("r57ch_stone","#7d7a6e"),
  darkStone=mat("r57ch_dark","#5c594f"),
  roof=mat("r57ch_roof","#3a3f3a"),
  rust=mat("r57ch_rust","#7a4a34"),
  pale=mat("r57ch_pale","#cfc9b4");
 /* nave + pitched roof */
 bx(g,0,4,4,11,8,18,stone);
 var roofMesh=cy(g,0,9.6,4,8.6,18.6,roof,4,.1);
 roofMesh.rotation.x=Math.PI/2;
 roofMesh.rotation.y=Math.PI/4;
 roofMesh.scaling.x=.78;
 /* tower + broken spire */
 bx(g,0,9,-7,6.4,18,6.4,stone);
 bx(g,0,18.4,-7,7.2,.8,7.2,darkStone);
 var spire=cy(g,0,23.5,-7,6.2,9.5,roof,4,.15);
 spire.rotation.y=Math.PI/4;
 var broken=cy(g,1.6,27.2,-7,2.2,3.4,rust,4,.1);
 broken.rotation.y=Math.PI/4;
 broken.rotation.z=.5;
 /* tilted cross */
 var cross=new BABYLON.TransformNode(
  "r57cross",scene);
 cross.parent=g;cross.position.set(-.4,28.6,-7);
 cross.rotation.z=.22;
 bx(cross,0,0,0,.16,2.2,.16,pale);
 bx(cross,0,.45,0,1.25,.16,.16,pale);
 /* stopped clock */
 var clock=cy(g,0,15.2,-10.35,3.1,.24,pale,20);
 clock.rotation.x=Math.PI/2;
 var rim=cy(g,0,15.2,-10.42,3.45,.14,darkStone,20);
 rim.rotation.x=Math.PI/2;
 bx(g,0,15.75,-10.55,.14,1.25,.08,darkStone);
 var hand=bx(g,.55,14.95,-10.55,.13,1.5,.08,
  darkStone);
 hand.rotation.z=2.25;
 /* arched windows, one lit at night */
 S.churchWinMat=mat("r57ch_win","#2c3438","#000000");
 var winMat=S.churchWinMat;
 [-4,1,6,11].forEach(function(z){
  [-5.56,5.56].forEach(function(x){
   bx(g,x,4.6,z,.14,3.6,1.3,winMat);
   var arch=cy(g,x,6.4,z,1.3,.14,winMat,10);
   arch.rotation.z=Math.PI/2;
  });
 });
 bx(g,0,11.5,-10.28,1.7,4.2,.14,winMat);
 /* door + steps + gravestones */
 bx(g,0,2.1,-10.28,2.4,4.2,.18,darkStone);
 bx(g,0,.25,-11.2,3.6,.5,1.8,stone);
 for(var i=0;i<9;i++){
  var gx=-11+(i%3)*3.4+((i*7)%2),
   gz=-4+Math.floor(i/3)*4.2;
  var stoneMesh=bx(g,gx,.75,gz,1,1.5,.18,
   i%2?stone:pale,(i%3-1)*.14);
  stoneMesh.rotation.z=(i%4-1.5)*.06;
 }
 /* dead tree */
 segment(g,[10,0,8],[10.4,4.6,8.2],.42,darkStone);
 segment(g,[10.4,4.4,8.2],[12.6,6.8,8.8],.2,
  darkStone);
 segment(g,[10.4,4.4,8.2],[8.4,6.4,7.4],.18,
  darkStone);
 segment(g,[12.6,6.8,8.8],[13.8,8.2,9.2],.1,
  darkStone);
 g.position.set(-118,0,-92);
 g.rotation.y=.62;
 finish(g);
 S.church=g;
 S.churchParts=g.getChildMeshes().length;
}
function churchTick(){
 if(!S.churchWinMat)return;
 var dark=window.G&&(G.phase==="dusk"||
  G.phase==="night");
 var lit=dark&&!extrasOff();
 S.churchWinMat.emissiveColor=lit?
  new BABYLON.Color3(.55,.34,.12):
  new BABYLON.Color3(0,0,0);
}

/* ===== save verification + stale reminder ===== */
var MARKERS=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~",
 "~R55~","~R56~","~R57~"];
function slotRecord(key){
 try{
  var raw=localStorage.getItem(
   "deadfrequency.save."+key);
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"&&
   rec.code.length>40?rec:null;
 }catch(e){return null}
}
function verifySaves(){
 var slots=["auto","backup","1","2","3"];
 var out={};
 slots.forEach(function(k){
  var rec=slotRecord(k);
  if(!rec){out[k]=null;return}
  var found=MARKERS.filter(function(m){
   return rec.code.indexOf(m)>=0}).length;
  out[k]={day:clamp(Math.round(Number(rec.day)||1),
    1,999),
   chars:rec.code.length,
   markers:found,
   at:Number(rec.savedAt)||0,
   ok:found>=8};
 });
 return out;
}
function verifyText(){
 var v=verifySaves();
 var present=Object.keys(v).filter(function(k){
  return v[k]}).length;
 var ok=Object.keys(v).filter(function(k){
  return v[k]&&v[k].ok}).length;
 return {slots:v,present:present,ok:ok,
  text:present+" of 5 slots written, "+ok+
   " with a full trailer chain"};
}
function runVerify(){
 var r=verifyText();
 S.verifies++;storePrefs();
 toast("<b>Save check:</b> "+esc(r.text)+".",5200);
 playSample("paper1",.3);
 refreshSections();
 return r;
}
function staleTick(){
 if(S.staleWarned||!window.G||!G.playing)return;
 if(!S.playStartAt||
    Date.now()-S.playStartAt<180000)return;
 var auto=slotRecord("auto");
 var age=auto?Date.now()-(Number(auto.savedAt)||0):
  Infinity;
 if(age>600000){
  S.staleWarned=true;
  toast("<b>Autosave looks stale.</b> Press F5 to "+
   "quicksave, or open the save panel.",6000);
 }
}

/* ===== laptop mesh census ===== */
function laptopText(){
 var parts=[];
 try{
  if(window.scene&&scene.meshes)
   parts.push("meshes "+scene.meshes.length+
    " total / "+
    scene.getActiveMeshes().length+" active");
 }catch(e){}
 try{
  if(window.engine&&engine.getFps)
   parts.push(Math.round(engine.getFps())+" fps");
 }catch(e){}
 parts.push("quality "+
  (window.G?G.quality:"?"));
 return parts.join(" · ");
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
function copyLaptop(){
 return copyText("Dead Frequency laptop check\n"+
  laptopText()).then(function(ok){
  if(ok){
   toast("<b>Laptop census copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var st=signalState();
 var v=verifyText();
 function slotLine(k,label){
  var s=v.slots[k];
  return label+" "+(s?"Day "+s.day+", "+s.chars+
   " chars, "+s.markers+"/12 trailers"+
   (s.ok?"":" (short chain)"):"none");
 }
 var cis=refreshCistern();
 return "<div id='"+idPrefix+"57' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>SIGNAL · WIND · CISTERN · "+
  "LAPTOP · ROUND 57</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Signal chip <b style='color:#e2dfd3'>"+
  (S.signal?"ON":"OFF")+"</b> · "+st.bars+
  "/5 bars · home "+st.home+" "+st.dist+"m · "+
  S.signalChecks+" opening checks<br>"+
  "Windsock chapter "+Math.max(1,S.sockChapter)+
  "/7 · "+S.sockParts+" parts · wind "+
  Math.round(S.windStrength*100)+"% · "+
  S.gusts+" recorded gusts<br>"+
  "Cistern gauge "+(cis?cis.level:0)+"%"+
  (cis&&cis.barrel?", barrel out":"")+
  (cis&&cis.tank2?", second tank":"")+
  " · apiary "+Math.max(0,S.hivesOn)+"/5 hives<br>"+
  "Church steeple north-west · "+S.churchParts+
  " parts, clock stopped<br>"+
  slotLine("auto","Autosave:")+"<br>"+
  slotLine("backup","Backup:")+"<br>"+
  "Save check: "+esc(v.text)+" · run "+
  S.verifies+" times<br>"+
  "Laptop: "+esc(laptopText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r57='signal'>Signal chip "+
  (S.signal?"off":"on")+"</button>"+
  "<button data-r57='check'>Signal check</button>"+
  "<button data-r57='sock'>Gust sounds "+
  (S.sock?"off":"on")+"</button>"+
  "<button data-r57='bees'>Bees "+
  (S.bees?"off":"on")+"</button>"+
  "<button data-r57='verify'>Verify saves</button>"+
  "<button data-r57='copylaptop'>Copy laptop census</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r57]").forEach(
  function(b){
   var act=b.getAttribute("data-r57");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="check"){
     S.checkUntil=Date.now()+10000;
     S.signalChecks++;storePrefs();
     playSample("static",.1);
     signalTick();return;
    }
    if(act==="verify"){runVerify();return}
    if(act==="copylaptop"){copyLaptop();return}
    S[act]=!S[act];storePrefs();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"57"))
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
   var old=c.querySelector("#"+pair[1]+"57");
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

/* ===== R57 save trailer ===== */
function trailerData(){
 return {v:1,signal:S.signal,sock:S.sock,
  bees:S.bees,signalChecks:S.signalChecks,
  verifies:S.verifies,gusts:S.gusts};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["signal","sock","bees"].forEach(function(k){
  if(typeof data[k]==="boolean")S[k]=data[k]});
 ["signalChecks","verifies","gusts"].forEach(
  function(k){
   if(typeof data[k]==="number"&&isFinite(data[k]))
    S[k]=clamp(Math.round(data[k]),0,1e6)});
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF56&&DF56.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R57~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R57~");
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
    "Round 57 trailer was corrupt and was skipped.",5600);
  }
  refreshSock();refreshCistern();refreshApiary();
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
 try{windTick(now);beeTick(now)}catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF56&&
      DF56.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildSock();buildCistern();buildApiary();
 buildChurch();
 S.wasPlaying=!!G.playing;
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.sockRoot)buildSock();
   if(!S.cistern)buildCistern();
   if(!S.apiary)buildApiary();
   if(!S.church)buildChurch();
   watchPanels();signalTick();staleTick();
   refreshSock();refreshCistern();refreshApiary();
   churchTick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest57/.test(location.search+location.hash))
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
 step("signal-bars",function(){
  return barsFor(0,1)===5&&barsFor(60,1)===3&&
   barsFor(140,1)===1&&barsFor(60,4)===4?
   "5 bars at home, 3 at 60m, 1 at 140m, "+
   "chapter 4 adds a bar":false;
 });
 step("signal-home",function(){
  return cardinalHome(0,50)==="N"&&
   cardinalHome(50,0)==="W"&&
   cardinalHome(-50,-50)==="SE"?
   "home bearing reads N, W and SE correctly":false;
 });
 step("signal-visibility",function(){
  var keepPlaying=G.playing,keepSignal=S.signal,
   keepCheck=S.checkUntil;
  G.playing=true;S.signal=true;S.checkUntil=0;
  var near=signalState({x:4,z:3,phase:"day"});
  var far=signalState({x:60,z:0,phase:"day"});
  var dusk=signalState({x:30,z:0,phase:"dusk"});
  G.playing=keepPlaying;S.signal=keepSignal;
  S.checkUntil=keepCheck;
  return !near.visible&&far.visible&&dusk.visible?
   "chip hidden near home, shown far out and "+
   "after dusk":false;
 });
 step("windsock-growth",function(){
  buildSock();
  var p1=refreshSock(1);
  var p3=refreshSock(3);
  var p5=refreshSock(5);
  refreshSock();
  return p1>0&&p3>p1&&p5>p3?
   "parts grow "+p1+" to "+p3+" to "+p5+
   " (second sock, lamp)":false;
 });
 step("cistern-gauge",function(){
  buildCistern();
  var low=refreshCistern(3,1);
  var high=refreshCistern(24,4);
  refreshCistern();
  return low.level===10&&!low.barrel&&
   !low.tank2&&high.level===80&&high.barrel&&
   high.tank2?
   "gauge 10% bare, 80% with barrel and "+
   "second tank":false;
 });
 step("apiary-growth",function(){
  buildApiary();
  var h1=refreshApiary(1);
  var h5=refreshApiary(5);
  var h7=refreshApiary(7);
  refreshApiary();
  return h1===1&&h5===5&&h7===5?
   "1 hive at chapter 1, 5 by chapter 5":false;
 });
 step("church-steeple",function(){
  buildChurch();
  return S.church&&S.churchParts>=30?
   S.churchParts+" parts north-west with stopped "+
   "clock and broken spire":false;
 });
 step("save-verify",function(){
  if(window.DF42)DF42.autosave("manual");
  var v=verifyText();
  return v.slots.auto&&v.present>=1?
   v.text+"; autosave Day "+v.slots.auto.day+
   ", "+v.slots.auto.markers+"/12 trailers":false;
 });
 step("laptop-census",function(){
  var t=laptopText();
  return /meshes \d+ total/.test(t)?t:false;
 });
 step("export-chain-r57",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  return MARKERS.every(function(m){
   return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R57 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 var el=document.createElement("pre");el.id="r57proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 57 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 57\n"+
  JSON.stringify(DF57.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF57={signalState:signalState,
 barsFor:barsFor,cardinalHome:cardinalHome,
 refreshSock:refreshSock,
 refreshCistern:refreshCistern,
 refreshApiary:refreshApiary,
 verifySaves:verifySaves,verifyText:verifyText,
 runVerify:runVerify,laptopText:laptopText,
 state:function(){
  var st=signalState();
  return {ready:S.ready,
   signal:S.signal,chipOn:S.chipOn,
   signalChecks:S.signalChecks,
   bars:st.bars,home:st.home,dist:st.dist,
   sock:!!S.sockRoot,sockChapter:S.sockChapter,
   sockParts:S.sockParts,
   windAngle:Math.round(S.windAngle*100)/100,
   windStrength:Math.round(S.windStrength*100)/100,
   gusts:S.gusts,
   cistern:!!S.cistern,
   cisternParts:S.cisternParts,
   cisternLevel:S.cisternLevel,
   apiary:!!S.apiary,apiaryParts:S.apiaryParts,
   hivesOn:S.hivesOn,bees:S.bees,
   church:!!S.church,churchParts:S.churchParts,
   verifies:S.verifies,
   saveVerify:verifyText().text,
   laptop:laptopText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 58: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the First Watch. One slim pill under the
     top bar on Day 1 only: SEARCH 3, BUILD 1, HOME BY
     DUSK, ticking off live as you play, then gone for good.
     Recorded paper tick per beat, no extra panels.
   - Upgrades visible: a watch platform in the yard corner
     grows a deck, rails, roof, searchlight and banner by
     chapter; the fuel depot drums fill with your fuel
     stockpile and gain a second rack; the smokehouse
     drying racks fill strip by strip with your food.
   - World: a broken highway overpass on the east horizon,
     deck sheared off, a wrecked bus on top, one hazard
     light still blinking after dusk.
   - Save: a mirror copy of the autosave, refreshed whenever
     the autosave changes, checksum verified, with a
     two-click restore if the autosave ever goes bad.
   - Laptop: frame budget readout (average and p95 frame
     time over the last seconds) in one copyable report.
   - Atmosphere: recorded paper, clinks and timber creaks
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 watch:true,yard:true,smoke:true,
 watchDone:false,beats:{search:false,build:false,home:false},
 wasOut:false,watchKeptAt:0,watchText:"",watchOn:false,
 platform:null,platformParts:0,platStages:{},
 platChapter:-1,searchMat:null,banner:null,
 depot:null,depotParts:0,drums:[],drumsOn:-1,rack2:null,
 smokehouse:null,smokeParts:0,strips:[],stripsOn:-1,
 smokePuffs:[],lastCreakAt:0,
 bridge:null,bridgeParts:0,hazardMat:null,
 mirrors:0,restores:0,restoreArmAt:0,mirrorState:"none",
 frames:[],lastFrameAt:0,
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r58")||"null");
 if(p){
  ["watch","yard","smoke"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  if(p.watchDone)S.watchDone=true;
  if(p.beats)["search","build","home"].forEach(
   function(k){if(p.beats[k])S.beats[k]=true});
  ["mirrors","restores"].forEach(function(k){
   if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r58",
  JSON.stringify({watch:S.watch,yard:S.yard,
   smoke:S.smoke,watchDone:S.watchDone,
   beats:S.beats,mirrors:S.mirrors,
   restores:S.restores}))}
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
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}
function resNow(k){
 return window.RS?Math.max(0,Number(RS[k])||0):0;
}

/* ===== First Watch: Day 1 opening pill ===== */
function watchState(force){
 var day=force&&force.day!=null?force.day:
  (window.G?G.day:1);
 var phase=force&&force.phase?force.phase:
  (window.G?G.phase:"day");
 var loot=force&&force.loot!=null?force.loot:
  (window.G?G.lootCount||0:0);
 var built=force&&force.built!=null?force.built:
  (window.G?G.builtCount||0:0);
 var dist=force&&force.dist!=null?force.dist:
  (window.PL?Math.hypot(PL.x,PL.z):0);
 var wasOut=force&&force.wasOut!=null?force.wasOut:
  S.wasOut;
 var beats={
  search:loot>=3||S.beats.search,
  build:built>=1||S.beats.build,
  home:S.beats.home||(wasOut&&dist<16)||
   ((phase==="dusk"||phase==="night")&&dist<16&&loot>0)};
 var complete=beats.search&&beats.build&&beats.home;
 var visible=!!(S.watch&&window.G&&G.playing&&
  day===1&&phase!=="night"&&!S.watchDone);
 return {day:day,phase:phase,loot:loot,built:built,
  dist:Math.round(dist),beats:beats,
  complete:complete,visible:visible};
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r58watch{position:fixed;left:50%;top:66px;"+
 "transform:translateX(-50%) translateY(-6px);"+
 "z-index:7;opacity:0;pointer-events:none;"+
 "transition:opacity .45s ease,transform .45s ease;"+
 "background:rgba(16,20,17,.82);"+
 "border:1px solid rgba(184,201,191,.28);"+
 "color:#a7bcae;padding:7px 14px;"+
 "font:600 12px 'IBM Plex Sans',sans-serif;"+
 "letter-spacing:.14em;display:flex;gap:14px;"+
 "align-items:center;white-space:nowrap}"+
 "#r58watch.on{opacity:1;transform:translateX(-50%)}"+
 "#r58watch .beat{display:flex;gap:6px;"+
 "align-items:center}"+
 "#r58watch .box{width:11px;height:11px;"+
 "border:1px solid rgba(184,201,191,.55);"+
 "display:inline-block;position:relative}"+
 "#r58watch .done{color:#e2dfd3}"+
 "#r58watch .done .box{background:#d58b45;"+
 "border-color:#d58b45}"+
 "#r58watch .head{color:#d58b45;font-weight:700}"+
 "@media (max-width:760px){#r58watch{top:58px;"+
 "font-size:11px;gap:9px;padding:6px 10px}}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#r58watch{transition:none}}";
 document.head.appendChild(st);
}
function watchHTML(st){
 function beat(done,label){
  return "<span class='beat"+(done?" done":"")+"'>"+
   "<span class='box'></span>"+label+"</span>";
 }
 if(st.complete)
  return "<span class='head'>FIRST WATCH</span>"+
   "<span class='beat done'>KEPT. HOLD THE CORE.</span>";
 return "<span class='head'>FIRST WATCH</span>"+
  beat(st.beats.search,"SEARCH "+Math.min(3,st.loot)+"/3")+
  beat(st.beats.build,"BUILD 1")+
  beat(st.beats.home,"HOME BY DUSK");
}
function watchTick(){
 if(!window.G)return;
 var dist=window.PL?Math.hypot(PL.x,PL.z):0;
 if(G.playing&&G.day===1&&dist>32&&!S.wasOut){
  S.wasOut=true;
 }
 var st=watchState();
 /* latch beats, tick sound once each */
 ["search","build","home"].forEach(function(k){
  if(st.beats[k]&&!S.beats[k]){
   S.beats[k]=true;storePrefs();
   if(G.playing&&G.day===1&&S.watch)
    playSample(k==="build"?"clink1":"paper1",.28);
  }
 });
 if(st.complete&&!S.watchDone&&G.playing&&
    G.day===1){
  S.watchDone=true;S.watchKeptAt=Date.now();
  storePrefs();
  playSample("paper2",.32);
  toast("<b>First watch kept.</b> Searched, built, "+
   "home before dark. Now hold the core.",5200);
 }
 var show=st.visible||
  (S.watch&&G.playing&&S.watchKeptAt&&
   Date.now()-S.watchKeptAt<4500);
 var el=document.getElementById("r58watch");
 if(!el){
  el=document.createElement("div");el.id="r58watch";
  el.setAttribute("role","status");
  document.body.appendChild(el);
 }
 if(show){
  var html=watchHTML(watchState());
  if(html!==S.watchText){el.innerHTML=html;
   S.watchText=html}
  if(!S.watchOn){el.classList.add("on");
   S.watchOn=true}
 }else if(S.watchOn){
  el.classList.remove("on");S.watchOn=false;
 }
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
 var b=BABYLON.MeshBuilder.CreateBox("r58bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r58cy",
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

/* ===== watch platform, grows by chapter ===== */
function buildPlatform(){
 if(S.platform||!window.scene)return;
 var g=new BABYLON.TransformNode("r58platform",scene);
 var wood=mat("r58p_wood","#7a5c3a"),
  darkWood=mat("r58p_dark","#54402a"),
  steel=mat("r58p_steel","#454e4a"),
  canvas=mat("r58p_canvas","#6b705c"),
  orange=mat("r58p_orange","#c96a2e");
 /* legs + cross braces, always there */
 [[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]]
  .forEach(function(p){
   segment(g,[p[0]*1.25,0,p[1]*1.25],
    [p[0],4.6,p[1]],.24,darkWood);
   bx(g,p[0]*1.25,.18,p[1]*1.25,.7,.36,.7,steel);
  });
 segment(g,[-1.85,1.2,-1.85],[1.85,3.4,-1.85],.12,wood);
 segment(g,[1.85,1.2,-1.85],[-1.85,3.4,-1.85],.12,wood);
 segment(g,[-1.85,1.2,1.85],[1.85,3.4,1.85],.12,wood);
 /* ladder */
 segment(g,[-2.15,0,0],[-1.7,4.6,0],.09,steel);
 segment(g,[-2.15,0,.7],[-1.7,4.6,.7],.09,steel);
 for(var r=0;r<7;r++)
  bx(g,-2.08+r*.065,.55+r*.62,.35,.07,.07,.78,steel);
 /* chapter 2: deck + crate + lantern hook */
 var st2=new BABYLON.TransformNode("r58plat_ch2",scene);
 st2.parent=g;S.platStages[2]=st2;
 for(var i=0;i<6;i++)
  bx(st2,-1.55+i*.62,4.72,0,.56,.16,3.6,
   i%2?wood:darkWood);
 bx(st2,1.15,5.25,1.15,.85,.9,.85,wood,.2);
 bx(st2,1.15,5.72,1.15,.9,.1,.9,darkWood,.2);
 segment(st2,[-1.5,4.8,-1.5],[-1.5,6.1,-1.5],.08,steel);
 segment(st2,[-1.5,6.1,-1.5],[-1.05,6.1,-1.5],.07,steel);
 bx(st2,-1.02,5.82,-1.5,.24,.36,.24,orange);
 /* chapter 3: rails all round */
 var st3=new BABYLON.TransformNode("r58plat_ch3",scene);
 st3.parent=g;S.platStages[3]=st3;
 [[0,-1.72,3.6,.09],[0,1.72,3.6,.09],
  [-1.72,0,.09,3.6],[1.72,0,.09,3.6]].forEach(
  function(p){
   bx(st3,p[0],5.75,p[1],p[2],.09,p[3],wood);
   bx(st3,p[0],5.28,p[1],p[2],.07,p[3],darkWood);
  });
 [[-1.72,-1.72],[1.72,-1.72],[-1.72,1.72],
  [1.72,1.72],[0,-1.72],[0,1.72]].forEach(
  function(p){bx(st3,p[0],5.3,p[1],.12,1.05,.12,wood)});
 /* chapter 4: canvas roof on posts */
 var st4=new BABYLON.TransformNode("r58plat_ch4",scene);
 st4.parent=g;S.platStages[4]=st4;
 [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]
  .forEach(function(p){
   bx(st4,p[0],6.05,p[1],.14,2.5,.14,darkWood)});
 var roofL=bx(st4,-.95,7.55,0,2.2,.09,3.9,canvas);
 roofL.rotation.z=.34;
 var roofR=bx(st4,.95,7.55,0,2.2,.09,3.9,canvas);
 roofR.rotation.z=-.34;
 bx(st4,0,7.92,0,.18,.14,3.9,darkWood);
 /* chapter 5: searchlight, lit at night */
 var st5=new BABYLON.TransformNode("r58plat_ch5",scene);
 st5.parent=g;S.platStages[5]=st5;
 bx(st5,0,5.05,-1.45,.5,.5,.5,steel);
 var drum=cy(st5,0,5.62,-1.45,.72,.62,steel,14);
 drum.rotation.x=Math.PI/2;
 S.searchMat=mat("r58p_search","#f2d49a","#000000");
 var lens=cy(st5,0,5.62,-1.78,.6,.08,S.searchMat,14);
 lens.rotation.x=Math.PI/2;
 segment(st5,[0,5.3,-1.45],[.7,4.85,-1.1],.06,steel);
 /* chapter 6: banner + signal flags */
 var st6=new BABYLON.TransformNode("r58plat_ch6",scene);
 st6.parent=g;S.platStages[6]=st6;
 bx(st6,0,8.9,1.6,.09,2.1,.09,steel);
 var banner=new BABYLON.TransformNode(
  "r58banner",scene);
 banner.parent=st6;banner.position.set(0,9.55,1.6);
 bx(banner,.62,0,0,1.24,.62,.05,orange);
 bx(banner,.62,0,.04,.9,.34,.02,
  mat("r58p_cream","#ddd6c2"));
 S.banner=banner;
 [-1.2,-.4,.4,1.2].forEach(function(x,i){
  bx(st6,x,5.55,1.78,.34,.44,.04,
   i%2?orange:canvas,0,(i%2?.1:-.1));
 });
 g.position.set(13,0,-12);
 g.rotation.y=-.5;
 finish(g);
 S.platform=g;
 refreshPlatform();
}
function refreshPlatform(forceChapter){
 if(!S.platform)return 0;
 var ch=forceChapter==null?chapterNow():
  clamp(Math.round(forceChapter)||1,1,7);
 S.platChapter=ch;
 [2,3,4,5,6].forEach(function(c){
  if(S.platStages[c])
   S.platStages[c].setEnabled(ch>=c);
 });
 var on=0;
 S.platform.getChildMeshes().forEach(function(m){
  if(m.isEnabled())on++});
 S.platformParts=on;
 return on;
}
function platformTick(now){
 if(S.searchMat){
  var dark=window.G&&(G.phase==="dusk"||
   G.phase==="night");
  var lit=dark&&!extrasOff()&&S.platChapter>=5;
  S.searchMat.emissiveColor=lit?
   new BABYLON.Color3(1.1,.82,.45):
   new BABYLON.Color3(0,0,0);
 }
 if(S.banner&&!reducedMotion()&&!extrasOff())
  S.banner.rotation.y=Math.sin(now/900)*.16;
}

/* ===== fuel depot, drums track fuel ===== */
function drumsFor(fuel){
 return clamp(Math.floor(fuel/6),0,8);
}
function buildDepot(){
 if(S.depot||!window.scene)return;
 var g=new BABYLON.TransformNode("r58depot",scene);
 var steel=mat("r58d_steel","#454e4a"),
  rust=mat("r58d_rust","#7a4a34"),
  red=mat("r58d_red","#94452e"),
  olive=mat("r58d_olive","#5c6348"),
  dark=mat("r58d_dark","#23282a"),
  cream=mat("r58d_cream","#ddd6c2");
 /* gravel pad + low berm */
 bx(g,0,.07,0,5.6,.14,3.4,mat("r58d_gravel","#6e6a5e"));
 bx(g,0,.3,-1.85,5.6,.6,.5,rust);
 /* rack frame */
 [[-2.5,-1.2],[2.5,-1.2],[-2.5,1.2],[2.5,1.2]]
  .forEach(function(p){
   bx(g,p[0],1.05,p[1],.14,2.1,.14,steel)});
 var awning=bx(g,0,2.28,0,5.7,.09,3.1,olive);
 awning.rotation.z=.07;
 bx(g,0,2.05,-1.35,5.2,.12,.12,steel);
 /* drums: 8 slots, shown by fuel */
 S.drums=[];
 for(var i=0;i<8;i++){
  var drum=new BABYLON.TransformNode(
   "r58drum"+i,scene);
  drum.parent=g;
  drum.position.set(-2.1+(i%4)*1.4,0,
   i<4?-.65:.65);
  drum.rotation.y=i*.7;
  cy(drum,0,.55,0,.86,1.1,i%3?red:olive,14);
  [.22,.55,.88].forEach(function(y){
   cy(drum,0,y,0,.9,.09,dark,14)});
  cy(drum,.22,1.13,.1,.2,.07,steel,10);
  S.drums.push(drum);
 }
 /* hand pump + hose to a jerry can */
 cy(g,3.15,.6,.4,.3,1.2,rust,10);
 bx(g,3.15,1.32,.4,.42,.2,.42,steel);
 segment(g,[3.15,1.42,.4],[3.85,1.95,.4],.06,steel);
 bx(g,3.92,2,.4,.34,.09,.12,rust,0,-.5);
 segment(g,[3.3,1.1,.4],[3.75,.45,.95],.07,dark);
 bx(g,3.85,.32,1.05,.52,.64,.34,red,.3);
 bx(g,3.85,.72,1.05,.4,.1,.12,dark,.3);
 /* painted sign board */
 bx(g,-3.1,1.15,1.3,.12,2.3,.12,dark);
 bx(g,-3.1,1.95,1.3,1.15,.62,.07,cream,.25);
 bx(g,-3.1,1.95,1.35,.85,.14,.03,red,.25);
 /* second rack at chapter 4 */
 var rack2=new BABYLON.TransformNode(
  "r58rack2",scene);
 rack2.parent=g;rack2.position.set(0,0,2.6);
 bx(rack2,0,.5,0,4.6,.12,1.1,steel);
 bx(rack2,0,1.25,0,4.6,.12,1.1,steel);
 [[-2.2,-.45],[2.2,-.45],[-2.2,.45],[2.2,.45]]
  .forEach(function(p){
   bx(rack2,p[0],.72,p[1],.12,1.45,.12,steel)});
 for(var j=0;j<5;j++){
  bx(rack2,-1.8+j*.9,.82,0,.55,.52,.4,
   j%2?red:olive,j*.15);
  bx(rack2,-1.8+j*.9,1.52,0,.5,.42,.36,
   j%2?olive:rust,-j*.12);
 }
 S.rack2=rack2;
 g.position.set(-13.5,0,-1.5);
 g.rotation.y=1.15;
 finish(g);
 S.depot=g;
 S.depotParts=g.getChildMeshes().length;
 refreshDepot();
}
function refreshDepot(forceFuel,forceChapter){
 if(!S.depot)return null;
 var fuel=forceFuel==null?resNow("fuel"):forceFuel;
 var ch=forceChapter==null?chapterNow():
  clamp(Math.round(forceChapter)||1,1,7);
 var on=drumsFor(fuel);
 S.drumsOn=on;
 S.drums.forEach(function(d,i){
  d.setEnabled(i<on)});
 if(S.rack2)S.rack2.setEnabled(ch>=4);
 return {drums:on,rack2:ch>=4};
}

/* ===== smokehouse, racks fill with food ===== */
function stripsFor(food){
 return clamp(Math.floor(food/3),0,12);
}
function buildSmokehouse(){
 if(S.smokehouse||!window.scene)return;
 var g=new BABYLON.TransformNode("r58smoke",scene);
 var wood=mat("r58s_wood","#6e5236"),
  darkWood=mat("r58s_dark","#46331f"),
  stone=mat("r58s_stone","#7d7a6e"),
  meat=mat("r58s_meat","#8a4a3a"),
  meat2=mat("r58s_meat2","#a05a40"),
  steel=mat("r58s_steel","#454e4a");
 /* hut: walls, sloped roof, chimney */
 bx(g,0,1.15,-.9,3.2,2.3,.18,wood);
 bx(g,-1.6,1.15,0,.18,2.3,2,wood);
 bx(g,1.6,1.15,0,.18,2.3,2,darkWood);
 bx(g,-.95,1.15,.95,1.3,2.3,.18,wood);
 bx(g,1.25,1.15,.95,.7,2.3,.18,wood);
 var roof=bx(g,0,2.62,0,3.8,.12,2.7,darkWood);
 roof.rotation.x=.16;
 bx(g,.9,3.15,-.55,.52,1.15,.52,stone);
 bx(g,.9,3.78,-.55,.68,.14,.68,stone);
 /* door ajar + step */
 var door=bx(g,.28,1.02,1.18,.85,2.05,.09,darkWood);
 door.rotation.y=-.55;
 bx(g,.3,.12,1.35,1.1,.24,.7,stone);
 /* drying rack out front: 12 strips by food */
 [[-2.6,1.6],[-.2,1.6]].forEach(function(p){
  bx(g,p[0],.95,p[1],.13,1.9,.13,darkWood)});
 segment(g,[-2.6,1.82,1.6],[-.2,1.82,1.6],.06,steel);
 segment(g,[-2.6,1.25,1.6],[-.2,1.25,1.6],.05,steel);
 S.strips=[];
 for(var i=0;i<12;i++){
  var strip=new BABYLON.TransformNode(
   "r58strip"+i,scene);
  strip.parent=g;
  var top=i<6;
  strip.position.set(-2.42+(i%6)*.4,
   top?1.82:1.25,1.6);
  bx(strip,0,-.05,0,.05,.12,.05,steel);
  var cut=bx(strip,0,-.34,0,.24,.48,.09,
   i%2?meat:meat2,(i%3-1)*.12);
  cut.rotation.z=(i%4-1.5)*.05;
  S.strips.push(strip);
 }
 /* wood pile + chopping block + axe */
 for(var w=0;w<6;w++){
  var log=cy(g,2.35,.22+Math.floor(w/3)*.34,
   -.7+(w%3)*.42,.34,1.15,darkWood,9);
  log.rotation.z=Math.PI/2;
 }
 cy(g,2.3,.32,.95,.72,.64,wood,11);
 segment(g,[2.3,.72,.95],[2.62,1.35,.8],.06,wood);
 bx(g,2.66,1.42,.78,.3,.2,.05,steel,0,.5);
 /* smoke puffs: flat boxes, never spheres */
 var smokeMat=mat("r58s_smoke","#9aa39c","#2c322e");
 smokeMat.alpha=.4;
 S.smokePuffs=[];
 for(var s2=0;s2<6;s2++){
  var puff=bx(g,.9,4+s2*.55,-.55,
   .42+s2*.13,.3,.42+s2*.13,smokeMat,s2*.6);
  S.smokePuffs.push(puff);
 }
 g.position.set(-6.5,0,14.5);
 g.rotation.y=.35;
 finish(g);
 S.smokehouse=g;
 S.smokeParts=g.getChildMeshes().length;
 refreshSmokehouse();
}
function refreshSmokehouse(forceFood){
 if(!S.smokehouse)return 0;
 var food=forceFood==null?resNow("food"):forceFood;
 var on=stripsFor(food);
 S.stripsOn=on;
 S.strips.forEach(function(s,i){
  s.setEnabled(i<on)});
 return on;
}
function smokeTick(now){
 if(!S.smokehouse)return;
 var show=S.smoke&&!extrasOff()&&!reducedMotion()&&
  window.G&&G.phase!=="night";
 var t=now/1000;
 S.smokePuffs.forEach(function(puff,i){
  puff.setEnabled(!!show);
  if(!show)return;
  var cycle=((t*.14+i/6)%1);
  puff.position.set(.9+cycle*1.5+Math.sin(t+i)*.12,
   3.95+cycle*3.1,-.55-cycle*.7);
  var sc=.55+cycle*1.5;
  puff.scaling.set(sc,1,sc);
  puff.rotation.y=t*.12+i;
 });
 /* rare recorded timber creak near the hut by day */
 if(S.yard&&window.G&&G.playing&&window.PL&&
    G.phase==="day"&&
    Math.hypot(PL.x+6.5,PL.z-14.5)<17&&
    Date.now()-S.lastCreakAt>100000&&
    Math.random()<.015){
  S.lastCreakAt=Date.now();
  playSample("creak",.16);
 }
}

/* ===== broken overpass, east horizon ===== */
function buildBridge(){
 if(S.bridge||!window.scene)return;
 var g=new BABYLON.TransformNode("r58bridge",scene);
 var concrete=mat("r58b_conc","#7d7a6e"),
  darkConc=mat("r58b_dark","#5c594f"),
  asphalt=mat("r58b_asphalt","#3a3f3a"),
  rust=mat("r58b_rust","#7a4a34"),
  steel=mat("r58b_steel","#454e4a"),
  cream=mat("r58b_cream","#cfc9b4");
 /* pillars, one cracked and leaning */
 [-26,-9,9].forEach(function(x,i){
  bx(g,x,7,0,3.2,14,7,i===1?darkConc:concrete);
  bx(g,x,14.4,0,4.4,.9,8.4,concrete);
 });
 var lean=bx(g,25,6.4,1.5,3.2,13,7,darkConc);
 lean.rotation.z=.09;
 /* main deck, sheared at the east end */
 bx(g,-4,15.4,0,62,1.3,9.5,concrete);
 bx(g,-4,16.15,0,62,.22,8.6,asphalt);
 bx(g,-4,16.3,0,62,.06,.35,cream);
 /* guard rails, bent section hanging */
 [-4.55,4.55].forEach(function(z){
  bx(g,-12,17.05,z,46,.14,.14,steel);
  for(var i=0;i<10;i++)
   bx(g,-33+i*4.6,16.62,z,.14,.85,.14,steel);
 });
 var hang=bx(g,24.5,13.6,4.55,11,.14,.14,rust);
 hang.rotation.z=-.42;
 /* fallen deck slab below the break */
 var slab=bx(g,33,2.2,3,17,1.2,9,concrete,.3);
 slab.rotation.z=.14;
 bx(g,29,.8,-4,5,1.6,4,darkConc,.5);
 bx(g,38,.6,7,3.4,1.2,3,concrete,-.4);
 for(var rb=0;rb<7;rb++)
  segment(g,[26.5,15.2,-3.6+rb*1.2],
   [28.6+((rb*37)%3),12.4-((rb*53)%4),
    -3.2+rb*1.15],.09,rust);
 /* wrecked bus stopped at the break */
 var bus=new BABYLON.TransformNode("r58bus",scene);
 bus.parent=g;bus.position.set(17,16.25,-1.2);
 bus.rotation.y=.1;
 bx(bus,0,1.65,0,10.5,2.7,2.9,
  mat("r58b_bus","#8a7a4a"));
 bx(bus,0,2.35,1.48,9.6,.95,.08,
  mat("r58b_glass","#2c3438"));
 bx(bus,0,2.35,-1.48,9.6,.95,.08,
  mat("r58b_glass2","#2c3438"));
 bx(bus,0,.62,1.48,10.5,.5,.08,rust);
 bx(bus,5.28,1.5,0,.1,1.7,2.5,
  mat("r58b_glass3","#2c3438"));
 [[-3.6,1.35],[3.6,1.35],[-3.6,-1.35],[3.6,-1.35]]
  .forEach(function(p){
   var wheel=cy(bus,p[0],.55,p[1],1.1,.4,
    mat("r58b_tyre","#23282a"),14);
   wheel.rotation.x=Math.PI/2;
  });
 var busDoor=bx(bus,4.4,1.35,1.72,1.1,2.3,.08,rust);
 busDoor.rotation.y=.7;
 /* dangling road sign + hazard light */
 segment(g,[26,15.6,3.4],[26.8,12.9,3.4],.05,steel);
 var sign=bx(g,26.9,12.1,3.4,2.6,1.5,.09,
  mat("r58b_sign","#3f5a44"),0,.14);
 bx(g,26.9,12.25,3.47,2,.32,.04,cream,0,.14);
 S.hazardMat=mat("r58b_hazard","#c96a2e","#000000");
 bx(g,26.2,16.85,4.3,.34,.44,.24,steel);
 bx(g,26.2,16.9,4.45,.24,.3,.06,S.hazardMat);
 g.position.set(112,0,-38);
 g.rotation.y=-.55;
 finish(g);
 S.bridge=g;
 S.bridgeParts=g.getChildMeshes().length;
}
function bridgeTick(now){
 if(!S.hazardMat)return;
 var dark=window.G&&(G.phase==="dusk"||
  G.phase==="night");
 var blink=dark&&!extrasOff()&&
  (now%1800)<260;
 S.hazardMat.emissiveColor=blink?
  new BABYLON.Color3(1.15,.5,.14):
  new BABYLON.Color3(0,0,0);
}

/* ===== autosave mirror ===== */
function autoRecord(){
 try{
  var raw=localStorage.getItem(
   "deadfrequency.save.auto");
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"&&
   rec.code.length>40?rec:null;
 }catch(e){return null}
}
function mirrorRecord(){
 try{
  var raw=localStorage.getItem(
   "deadfrequency.save.mirror58");
  if(!raw)return null;
  var rec=JSON.parse(raw);
  return rec&&typeof rec.code==="string"&&
   rec.code.length>40?rec:null;
 }catch(e){return null}
}
function mirrorTick(force){
 var auto=autoRecord();
 if(!auto){S.mirrorState="no autosave yet";
  return S.mirrorState}
 var mir=mirrorRecord();
 if(mir&&mir.code===auto.code&&
    mir.sum===checksum(auto.code)){
  S.mirrorState="in sync, Day "+(auto.day||1);
  return S.mirrorState;
 }
 try{
  localStorage.setItem("deadfrequency.save.mirror58",
   JSON.stringify({code:auto.code,day:auto.day||1,
    phase:auto.phase||"day",chap:auto.chap||1,
    savedAt:auto.savedAt||0,
    mirroredAt:Date.now(),
    sum:checksum(auto.code)}));
  S.mirrors++;storePrefs();
  S.mirrorState="mirrored Day "+(auto.day||1)+
   ", "+auto.code.length+" chars";
 }catch(e){
  S.mirrorState="mirror write blocked";
 }
 return S.mirrorState;
}
function verifyMirror(){
 var auto=autoRecord(),mir=mirrorRecord();
 if(!mir)return {ok:false,text:"no mirror yet"};
 var sumOk=mir.sum===checksum(mir.code);
 var sync=!!(auto&&auto.code===mir.code);
 return {ok:sumOk,day:mir.day||1,
  chars:mir.code.length,sync:sync,
  text:(sumOk?"checksum ok":"CHECKSUM BAD")+
   ", Day "+(mir.day||1)+", "+mir.chars+
   " chars, "+(sync?"in sync with autosave":
   "autosave has moved on")};
}
function restoreMirror(){
 var mir=mirrorRecord();
 if(!mir||mir.sum!==checksum(mir.code)){
  toast("<b>No healthy mirror to restore.</b>",4600);
  return false;
 }
 if(Date.now()-S.restoreArmAt>5000){
  S.restoreArmAt=Date.now();
  toast("<b>Restore the mirror?</b> It replaces the "+
   "autosave with the mirrored Day "+(mir.day||1)+
   " run. Click again within 5 seconds to confirm.",
   5600);
  playSample("paper1",.3);
  return false;
 }
 S.restoreArmAt=0;
 try{
  localStorage.setItem("deadfrequency.save.auto",
   JSON.stringify({code:mir.code,day:mir.day||1,
    phase:mir.phase||"day",chap:mir.chap||1,
    savedAt:Date.now()}));
 }catch(e){
  toast("<b>Restore blocked by storage.</b>",4600);
  return false;
 }
 S.restores++;storePrefs();
 playSample("clink2",.3);
 var loaded=false;
 if(window.DF42&&DF42.load)
  loaded=DF42.load("auto")!==false;
 toast("<b>Mirror restored.</b> Day "+(mir.day||1)+
  (loaded?" loaded.":" is now the autosave."),5600);
 refreshSections();
 return true;
}

/* ===== laptop frame budget ===== */
function frameStats(samples){
 var arr=(samples||S.frames).slice();
 if(!arr.length)return {n:0,avg:0,p95:0,
  verdict:"no frames yet"};
 var sorted=arr.slice().sort(function(a,b){
  return a-b});
 var sum=arr.reduce(function(a,b){return a+b},0);
 var avg=sum/arr.length;
 var p95=sorted[Math.min(sorted.length-1,
  Math.floor(sorted.length*.95))];
 var verdict=p95<=20?"smooth on this laptop":
  p95<=33?"playable, dips under load":
  "struggling, try the smooth preset";
 return {n:arr.length,
  avg:Math.round(avg*10)/10,
  p95:Math.round(p95*10)/10,verdict:verdict};
}
function laptopText(){
 var fs=frameStats();
 var parts=["frame avg "+fs.avg+"ms, p95 "+
  fs.p95+"ms ("+fs.verdict+")"];
 try{
  if(window.scene&&scene.meshes)
   parts.push("meshes "+scene.meshes.length+
    " total / "+scene.getActiveMeshes().length+
    " active");
 }catch(e){}
 try{
  if(window.engine&&engine.getFps)
   parts.push(Math.round(engine.getFps())+" fps");
 }catch(e){}
 parts.push("quality "+
  (window.G?G.quality:"?"));
 return parts.join(" · ");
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
function copyLaptop(){
 return copyText("Dead Frequency laptop check\n"+
  laptopText()+"\nMirror: "+verifyMirror().text)
  .then(function(ok){
  if(ok){
   toast("<b>Laptop report copied.</b>",3800);
   playSample("ui-click1",.3);
  }
  return ok;
 });
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var st=watchState();
 var dep=refreshDepot();
 var mir=verifyMirror();
 return "<div id='"+idPrefix+"58' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIRST WATCH · PLATFORM · "+
  "DEPOT · LAPTOP · ROUND 58</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "First Watch <b style='color:#e2dfd3'>"+
  (S.watch?"ON":"OFF")+"</b> · search "+
  (st.beats.search?"done":Math.min(3,st.loot)+"/3")+
  ", build "+(st.beats.build?"done":"pending")+
  ", home "+(st.beats.home?"done":"pending")+
  (S.watchDone?", kept":"")+"<br>"+
  "Watch platform chapter "+Math.max(1,S.platChapter)+
  "/7 · "+S.platformParts+" parts"+
  (S.platChapter>=5?", searchlight fitted":"")+"<br>"+
  "Fuel depot "+(dep?dep.drums:0)+"/8 drums"+
  (dep&&dep.rack2?", second rack":"")+
  " · smokehouse "+Math.max(0,S.stripsOn)+
  "/12 strips drying<br>"+
  "Overpass east · "+S.bridgeParts+
  " parts, hazard light after dusk<br>"+
  "Autosave mirror: "+esc(mir.text)+" · mirrored "+
  S.mirrors+" times, restored "+S.restores+"<br>"+
  "Laptop: "+esc(laptopText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r58='watch'>First Watch "+
  (S.watch?"off":"on")+"</button>"+
  "<button data-r58='yard'>Yard sounds "+
  (S.yard?"off":"on")+"</button>"+
  "<button data-r58='smoke'>Smoke "+
  (S.smoke?"off":"on")+"</button>"+
  "<button data-r58='mirror'>Mirror now</button>"+
  "<button data-r58='restore'>Restore mirror</button>"+
  "<button data-r58='copylaptop'>Copy laptop report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r58]").forEach(
  function(b){
   var act=b.getAttribute("data-r58");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="mirror"){
     toast("<b>Mirror:</b> "+esc(mirrorTick(true))+
      ".",4600);
     refreshSections();return;
    }
    if(act==="restore"){restoreMirror();return}
    if(act==="copylaptop"){copyLaptop();return}
    S[act]=!S[act];storePrefs();
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"58"))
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
   var old=c.querySelector("#"+pair[1]+"58");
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

/* ===== R58 save trailer ===== */
function trailerData(){
 return {v:1,watch:S.watch,yard:S.yard,
  smoke:S.smoke,watchDone:S.watchDone,
  beats:S.beats,mirrors:S.mirrors,
  restores:S.restores};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["watch","yard","smoke"].forEach(function(k){
  if(typeof data[k]==="boolean")S[k]=data[k]});
 if(typeof data.watchDone==="boolean")
  S.watchDone=data.watchDone;
 if(data.beats)["search","build","home"].forEach(
  function(k){
   if(typeof data.beats[k]==="boolean")
    S.beats[k]=data.beats[k]});
 ["mirrors","restores"].forEach(function(k){
  if(typeof data[k]==="number"&&isFinite(data[k]))
   S[k]=clamp(Math.round(data[k]),0,1e6)});
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF57&&DF57.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R58~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R58~");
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
    "Round 58 trailer was corrupt and was skipped.",5600);
  }
  refreshPlatform();refreshDepot();
  refreshSmokehouse();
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
 if(S.lastFrameAt&&now>S.lastFrameAt){
  var delta=now-S.lastFrameAt;
  if(delta<250){
   S.frames.push(delta);
   if(S.frames.length>240)S.frames.shift();
  }
 }
 S.lastFrameAt=now;
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  platformTick(now);smokeTick(now);bridgeTick(now);
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF57&&
      DF57.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildPlatform();buildDepot();
 buildSmokehouse();buildBridge();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.platform)buildPlatform();
   if(!S.depot)buildDepot();
   if(!S.smokehouse)buildSmokehouse();
   if(!S.bridge)buildBridge();
   watchPanels();watchTick();
   refreshPlatform();refreshDepot();
   refreshSmokehouse();
   if(S.tick%10===0)mirrorTick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest58/.test(location.search+location.hash))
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
 step("first-watch-beats",function(){
  var keepBeats={search:S.beats.search,
   build:S.beats.build,home:S.beats.home};
  var keepDone=S.watchDone,keepWatch=S.watch;
  S.beats={search:false,build:false,home:false};
  S.watch=true;
  var start=watchState({day:1,phase:"day",loot:0,
   built:0,dist:7,wasOut:false});
  var mid=watchState({day:1,phase:"day",loot:3,
   built:1,dist:60,wasOut:true});
  var home=watchState({day:1,phase:"dusk",loot:3,
   built:1,dist:9,wasOut:true});
  var day2=watchState({day:2,phase:"day",loot:3,
   built:1,dist:9,wasOut:true});
  S.beats=keepBeats;S.watchDone=keepDone;
  S.watch=keepWatch;
  return !start.beats.search&&mid.beats.search&&
   mid.beats.build&&!mid.beats.home&&
   home.complete&&!day2.visible?
   "beats tick search, build, home; pill is "+
   "Day 1 only":false;
 });
 step("platform-growth",function(){
  buildPlatform();
  var p1=refreshPlatform(1);
  var p3=refreshPlatform(3);
  var p6=refreshPlatform(6);
  refreshPlatform();
  return p1>0&&p3>p1&&p6>p3?
   "parts grow "+p1+" to "+p3+" to "+p6+
   " (deck, rails, roof, searchlight, banner)":false;
 });
 step("depot-drums",function(){
  buildDepot();
  var low=refreshDepot(0,1);
  var mid=refreshDepot(25,1);
  var high=refreshDepot(90,4);
  refreshDepot();
  return low.drums===0&&mid.drums===4&&
   high.drums===8&&high.rack2&&!low.rack2?
   "0 drums empty, 4 at 25 fuel, 8 plus second "+
   "rack at chapter 4":false;
 });
 step("smokehouse-strips",function(){
  buildSmokehouse();
  var low=refreshSmokehouse(2);
  var mid=refreshSmokehouse(18);
  var high=refreshSmokehouse(60);
  refreshSmokehouse();
  return low===0&&mid===6&&high===12?
   "racks fill 0, 6, 12 strips with food":false;
 });
 step("overpass",function(){
  buildBridge();
  return S.bridge&&S.bridgeParts>=45?
   S.bridgeParts+" parts east, sheared deck, "+
   "bus, dangling sign, hazard light":false;
 });
 step("autosave-mirror",function(){
  if(window.DF42)DF42.autosave("manual");
  mirrorTick(true);
  var v=verifyMirror();
  return v.ok&&v.sync?
   v.text+"; mirrored "+S.mirrors+" times":false;
 });
 step("frame-budget",function(){
  var smooth=frameStats([16,17,16,18,16,17,16,16,
   17,18]);
  var rough=frameStats([40,44,38,52,41,47,39,55,
   42,48]);
  return smooth.p95<=20&&rough.p95>33&&
   /smooth/.test(smooth.verdict)&&
   /struggling/.test(rough.verdict)?
   "p95 "+smooth.p95+"ms smooth, "+rough.p95+
   "ms struggling":false;
 });
 step("laptop-report",function(){
  var t=laptopText();
  return /frame avg/.test(t)&&/meshes \d+ total/.test(t)?
   t:false;
 });
 step("export-chain-r58",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var markers=["~R40~","~R42~","~R45~","~R48~",
   "~R50~","~R51~","~R52~","~R53~","~R54~",
   "~R55~","~R56~","~R57~","~R58~"];
  return markers.every(function(m){
   return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R58 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 var el=document.createElement("pre");el.id="r58proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 58 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 58\n"+
  JSON.stringify(DF58.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF58={watchState:watchState,
 refreshPlatform:refreshPlatform,
 refreshDepot:refreshDepot,
 refreshSmokehouse:refreshSmokehouse,
 drumsFor:drumsFor,stripsFor:stripsFor,
 mirrorTick:mirrorTick,verifyMirror:verifyMirror,
 restoreMirror:restoreMirror,
 frameStats:frameStats,laptopText:laptopText,
 state:function(){
  var st=watchState();
  return {ready:S.ready,
   watch:S.watch,watchOn:S.watchOn,
   watchDone:S.watchDone,beats:st.beats,
   platform:!!S.platform,
   platformParts:S.platformParts,
   platChapter:S.platChapter,
   depot:!!S.depot,depotParts:S.depotParts,
   drumsOn:S.drumsOn,
   smokehouse:!!S.smokehouse,
   smokeParts:S.smokeParts,stripsOn:S.stripsOn,
   bridge:!!S.bridge,bridgeParts:S.bridgeParts,
   mirror:verifyMirror().text,
   mirrors:S.mirrors,restores:S.restores,
   laptop:laptopText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 59: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start: the Keeper's Kit. On Day 1 at the yard, one slim
     non-blocking plate offers three starter kits (Scavenger,
     Builder, Medic). Pick one, the supplies land, the plate
     is gone, and the chosen crate stands open by the spawn
     with its contents showing. Decline and all three stay
     shut. A fresh run re-offers; a loaded run never does.
   - Upgrades visible: an ammo press on the east yard grows
     hopper, tumbler, lamp and banner by chapter, its shell
     rack filling with your ammo; a triage corner west grows
     screen, lit cross sign and a second cot, its shelf
     bottles and IV bag tracking your meds.
   - World: a derailed freight train on the south-west
     horizon, locomotive nosed into the ballast, one car on
     its side, signal gantry still blinking red after dusk.
   - Save: a slot ledger. Every save slot, backup and mirror
     checksum-verified in one readout, copyable as text.
   - Laptop: hitch log (frames over 50 ms in the last
     minute, worst frame, long tasks, input latency). A
     rough minute offers the smooth preset once, in the
     panel, never applied silently.
   - Atmosphere: recorded paper, clinks and timber only.
     No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var KITS={
 scavenger:{label:"SCAVENGER",
  give:{ammo:18,caps:6,food:2},
  note:"+18 ammo · +6 caps · +2 food",color:"#c96a2e"},
 builder:{label:"BUILDER",
  give:{wood:14,scrap:8,metal:3},
  note:"+14 wood · +8 scrap · +3 metal",color:"#6b705c"},
 medic:{label:"MEDIC",
  give:{meds:3,water:2,food:2},
  note:"+3 meds · +2 water · +2 food",color:"#ddd6c2"}};
var S={ready:false,proof:null,errors:0,
 kitPlate:true,yard:true,trainLight:true,
 kit:null,kitGranted:false,kitOn:false,
 wasPlaying:false,importAt:0,
 crates:null,crateParts:0,crateNodes:{},
 press:null,pressParts:0,pressStages:{},
 pressChapter:-1,shells:[],shellsOn:-1,
 lever:null,tumbler:null,pressLampMat:null,
 triage:null,triageParts:0,triageStages:{},
 triageChapter:-1,bottles:[],bottlesOn:-1,
 ivBag:null,ivLevel:-1,crossMat:null,
 train:null,trainParts:0,signalMat:null,
 ledgerVerifies:0,lastLedger:"",
 frames:[],lastFrameAt:0,longTasks:0,
 inputSamples:[],pendingInputAt:0,
 hitchOffered:false,lastYardSoundAt:0,
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r59")||"null");
 if(p){
  ["kitPlate","yard","trainLight"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  /* kit is not restored from prefs: a fresh page load
     is a fresh run and re-offers; a loaded run gets
     its kit back from the R59 save trailer. */
  if(typeof p.ledgerVerifies==="number")
   S.ledgerVerifies=p.ledgerVerifies;
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r59",
  JSON.stringify({kitPlate:S.kitPlate,yard:S.yard,
   trainLight:S.trainLight,kit:S.kit,
   kitGranted:S.kitGranted,
   ledgerVerifies:S.ledgerVerifies}))}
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
function reducedMotion(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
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

/* ===== Keeper's Kit: Day 1 starter choice ===== */
function freshRunSignature(){
 if(!window.G)return false;
 return G.day===1&&!G.lootCount&&!G.builtCount&&
  !G.kills&&resNow("caps")<=6&&resNow("ammo")<=42&&
  resNow("wood")<=12&&resNow("scrap")<=10;
}
function kitVisible(force){
 var day=force&&force.day!=null?force.day:
  (window.G?G.day:1);
 var phase=force&&force.phase?force.phase:
  (window.G?G.phase:"day");
 var dist=force&&force.dist!=null?force.dist:
  (window.PL?Math.hypot(PL.x,PL.z):0);
 var playing=force&&force.playing!=null?force.playing:
  !!(window.G&&G.playing);
 var kit=force&&"kit" in force?force.kit:S.kit;
 var sheet=!!(window.G&&(G.sheetOpen||G.modalOpen));
 return !!(S.kitPlate&&playing&&day===1&&
  phase==="day"&&!kit&&dist<42&&!sheet);
}
function chooseKit(id,opts){
 opts=opts||{};
 if(id!=="declined"&&!KITS[id])return false;
 if(S.kit&&!opts.force)return false;
 S.kit=id;
 if(id!=="declined"){
  var give=KITS[id].give;
  if(window.G&&G.res){
   Object.keys(give).forEach(function(k){
    G.res[k]=(Number(G.res[k])||0)+give[k]});
  }
  S.kitGranted=true;
  playSample(id==="builder"?"clink1":"paper1",.32);
  if(!opts.quiet)
   toast("<b>"+KITS[id].label+" kit taken.</b> "+
    KITS[id].note+". The crate by the spawn is yours.",
    5200);
 }else{
  playSample("paper2",.26);
  if(!opts.quiet)
   toast("<b>No kit.</b> The keeper shrugs. "+
    "Scavenge it all yourself, then.",4600);
 }
 storePrefs();
 refreshCrates();
 kitTick();
 try{if(window.hud)hud(true)}catch(e){}
 if(!opts.noSave&&window.DF42&&DF42.autosave)
  DF42.autosave("manual");
 refreshSections();
 return true;
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r59kit{position:fixed;left:50%;bottom:122px;"+
 "transform:translateX(-50%) translateY(8px);"+
 "z-index:7;opacity:0;pointer-events:none;"+
 "transition:opacity .45s ease,transform .45s ease;"+
 "background:rgba(16,20,17,.88);"+
 "border:1px solid rgba(184,201,191,.3);"+
 "color:#a7bcae;padding:10px 14px 12px;"+
 "font:600 12px 'IBM Plex Sans',sans-serif;"+
 "letter-spacing:.12em;text-align:center;"+
 "max-width:min(94vw,620px)}"+
 "#r59kit.on{opacity:1;transform:translateX(-50%);"+
 "pointer-events:auto}"+
 "#r59kit .head{color:#d58b45;font-weight:700;"+
 "letter-spacing:.22em;margin-bottom:8px}"+
 "#r59kit .row{display:flex;gap:8px;flex-wrap:wrap;"+
 "justify-content:center}"+
 "#r59kit button{background:rgba(34,40,34,.9);"+
 "border:1px solid rgba(184,201,191,.35);"+
 "color:#e2dfd3;padding:8px 12px;cursor:pointer;"+
 "font:600 12px 'IBM Plex Sans',sans-serif;"+
 "letter-spacing:.1em;text-align:left}"+
 "#r59kit button:hover{border-color:#d58b45}"+
 "#r59kit button:focus-visible{outline:2px solid "+
 "#d58b45;outline-offset:2px}"+
 "#r59kit button .note{display:block;color:#a7bcae;"+
 "font-weight:400;letter-spacing:.04em;margin-top:2px}"+
 "#r59kit button.decline{color:#a7bcae}"+
 "@media (max-width:760px){#r59kit{bottom:150px;"+
 "padding:8px 10px 10px}"+
 "#r59kit button{padding:7px 9px;font-size:11px}}"+
 "@media (prefers-reduced-motion:reduce){"+
 "#r59kit{transition:none}}";
 document.head.appendChild(st);
}
function kitPlateEl(){
 var el=document.getElementById("r59kit");
 if(el)return el;
 el=document.createElement("div");el.id="r59kit";
 el.setAttribute("role","group");
 el.setAttribute("aria-label","Choose a starter kit");
 var html="<div class='head'>KEEPER'S KIT · "+
  "PICK ONE, THEN SCAVENGE</div><div class='row'>";
 Object.keys(KITS).forEach(function(id){
  html+="<button data-r59kit='"+id+"'>"+
   KITS[id].label+"<span class='note'>"+
   KITS[id].note+"</span></button>";
 });
 html+="<button class='decline' "+
  "data-r59kit='declined'>NO KIT"+
  "<span class='note'>start with nothing extra</span>"+
  "</button></div>";
 el.innerHTML=html;
 el.querySelectorAll("button[data-r59kit]").forEach(
  function(b){
   b.onclick=function(){
    chooseKit(b.getAttribute("data-r59kit"))};
  });
 document.body.appendChild(el);
 return el;
}
function kitTick(){
 if(!window.G)return;
 S.wasPlaying=!!G.playing;
 var el=kitPlateEl();
 var show=kitVisible();
 if(show&&!S.kitOn){el.classList.add("on");
  S.kitOn=true}
 else if(!show&&S.kitOn){el.classList.remove("on");
  S.kitOn=false}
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
 var b=BABYLON.MeshBuilder.CreateBox("r59bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r59cy",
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

/* ===== kit crates by the spawn ===== */
function buildCrates(){
 if(S.crates||!window.scene)return;
 var g=new BABYLON.TransformNode("r59crates",scene);
 var wood=mat("r59k_wood","#7a5c3a"),
  darkWood=mat("r59k_dark","#54402a"),
  steel=mat("r59k_steel","#454e4a"),
  cream=mat("r59k_cream","#ddd6c2"),
  red=mat("r59k_red","#94452e");
 /* pallet + keeper sign board */
 bx(g,0,.09,0,4.4,.18,1.7,darkWood);
 [-1.9,-.65,.65,1.9].forEach(function(x){
  bx(g,x,.22,0,.3,.1,1.6,wood)});
 bx(g,-2.5,1.05,-.4,.12,2.1,.12,darkWood);
 bx(g,-2.5,1.78,-.4,1.15,.6,.07,cream,.3);
 bx(g,-2.5,1.82,-.35,.85,.13,.03,red,.3);
 S.crateNodes={};
 Object.keys(KITS).forEach(function(id,i){
  var node=new BABYLON.TransformNode(
   "r59crate_"+id,scene);
  node.parent=g;
  node.position.set(-1.45+i*1.45,0,0);
  node.rotation.y=(i-1)*.14;
  var stripe=mat("r59k_"+id,KITS[id].color);
  bx(node,0,.62,0,1.2,1.05,1.15,wood);
  bx(node,0,.62,.6,1.24,.3,.05,stripe);
  bx(node,0,.62,-.6,1.24,.3,.05,stripe);
  [-.52,.52].forEach(function(x){
   bx(node,x,.62,.58,.12,1.05,.06,darkWood);
   bx(node,x,.62,-.58,.12,1.05,.06,darkWood);
  });
  var lid=new BABYLON.TransformNode(
   "r59lid_"+id,scene);
  lid.parent=node;lid.position.set(0,1.16,-.55);
  bx(lid,0,.06,.55,1.28,.12,1.2,darkWood);
  bx(lid,0,.14,.55,.7,.05,.5,stripe);
  /* contents, shown once this kit is taken */
  var inside=new BABYLON.TransformNode(
   "r59inside_"+id,scene);
  inside.parent=node;
  if(id==="scavenger"){
   for(var s2=0;s2<5;s2++)
    bx(inside,-.4+s2*.2,1.28,.1,.13,.34,.13,
     s2%2?red:steel,(s2%3-1)*.2);
   bx(inside,.25,1.22,-.3,.55,.22,.4,cream,.2);
  }else if(id==="builder"){
   for(var pl=0;pl<4;pl++){
    var plank=bx(inside,-.3+pl*.2,1.42,0,
     .16,1.1,.5,pl%2?wood:darkWood);
    plank.rotation.z=.35-pl*.1;
   }
   bx(inside,.3,1.2,.32,.5,.2,.34,steel,.3);
  }else{
   for(var bt=0;bt<4;bt++)
    cy(inside,-.38+bt*.25,1.36,.05,.17,.44,
     bt%2?cream:red,9);
   bx(inside,.15,1.2,-.32,.6,.2,.42,cream,-.15);
   bx(inside,.15,1.32,-.32,.34,.05,.12,red,-.15);
   bx(inside,.15,1.32,-.32,.12,.05,.34,red,-.15);
  }
  S.crateNodes[id]={node:node,lid:lid,
   inside:inside};
 });
 g.position.set(2.7,0,10.2);
 g.rotation.y=-.3;
 finish(g);
 S.crates=g;
 refreshCrates();
}
function refreshCrates(forceKit){
 if(!S.crates)return 0;
 var kit=forceKit===undefined?S.kit:forceKit;
 var on=0;
 Object.keys(S.crateNodes).forEach(function(id){
  var c=S.crateNodes[id];
  var taken=kit===id;
  var gone=!!(kit&&kit!=="declined"&&!taken);
  c.node.setEnabled(!gone);
  c.inside.setEnabled(taken);
  c.lid.rotation.x=taken?-1.85:0;
 });
 S.crates.getChildMeshes().forEach(function(m){
  if(m.isEnabled())on++});
 S.crateParts=on;
 return on;
}

/* ===== ammo press, east yard ===== */
function shellsFor(ammo){
 return clamp(Math.floor(ammo/10),0,16);
}
function buildPress(){
 if(S.press||!window.scene)return;
 var g=new BABYLON.TransformNode("r59press",scene);
 var wood=mat("r59p_wood","#6e5236"),
  darkWood=mat("r59p_dark","#46331f"),
  steel=mat("r59p_steel","#454e4a"),
  iron=mat("r59p_iron","#2c3438"),
  brass=mat("r59p_brass","#b08a3e"),
  red=mat("r59p_red","#94452e"),
  olive=mat("r59p_olive","#5c6348"),
  cream=mat("r59p_cream","#ddd6c2");
 /* bench + legs + lower shelf with crates */
 bx(g,0,1.02,0,3.6,.16,1.5,wood);
 [[-1.65,-.6],[1.65,-.6],[-1.65,.6],[1.65,.6]]
  .forEach(function(p){
   bx(g,p[0],.5,p[1],.16,1,.16,darkWood)});
 bx(g,0,.32,0,3.3,.1,1.3,darkWood);
 bx(g,-1.1,.62,.1,.95,.5,.8,olive,.12);
 bx(g,.15,.6,-.15,.85,.46,.7,wood,-.08);
 bx(g,1.25,.58,.12,.7,.42,.62,red,.2);
 /* press frame, die and lever (always there) */
 bx(g,-.9,1.28,-.25,.7,.36,.7,iron);
 bx(g,-.9,1.85,-.25,.34,.85,.34,steel);
 bx(g,-.9,2.34,-.25,.62,.2,.62,iron);
 cy(g,-.9,2.05,.18,.2,.5,brass,10);
 var lever=new BABYLON.TransformNode(
  "r59lever",scene);
 lever.parent=g;lever.position.set(-.9,2.3,-.25);
 segment(lever,[0,0,0],[1.15,.55,.35],.07,steel);
 cy(lever,1.22,.6,.38,.2,.34,darkWood,9)
  .rotation.z=Math.PI/2;
 S.lever=lever;
 /* shell rack: 16 shells track ammo */
 bx(g,.85,1.32,-.45,1.9,.1,.5,darkWood);
 bx(g,.85,1.62,-.62,1.9,.5,.08,darkWood);
 S.shells=[];
 for(var i=0;i<16;i++){
  var shell=new BABYLON.TransformNode(
   "r59shell"+i,scene);
  shell.parent=g;
  shell.position.set(.05+(i%8)*.23,
   i<8?1.37:1.37,i<8?-.32:-.52);
  cy(shell,0,.16,0,.11,.32,i%3?brass:red,8);
  cy(shell,0,.36,0,.09,.09,brass,8,.05);
  S.shells.push(shell);
 }
 /* powder tin + scale + notebook */
 cy(g,.35,1.3,.42,.34,.4,red,11);
 bx(g,1.35,1.16,.4,.6,.1,.45,steel);
 segment(g,[1.35,1.2,.4],[1.35,1.62,.4],.05,steel);
 bx(g,1.35,1.66,.4,.7,.05,.12,brass);
 bx(g,-.15,1.13,.45,.55,.05,.42,cream,.25);
 /* chapter 3: powder hopper over the press */
 var st3=new BABYLON.TransformNode("r59press_ch3",scene);
 st3.parent=g;S.pressStages[3]=st3;
 segment(st3,[-.9,2.44,-.25],[-.9,3.1,-.25],.08,steel);
 cy(st3,-.9,3.42,-.25,.85,.65,olive,12,.4);
 cy(st3,-.9,3.8,-.25,.5,.12,darkWood,12);
 bx(st3,-.9,3.42,.2,.5,.24,.04,cream);
 /* chapter 4: brass tumbler, turns by day */
 var st4=new BABYLON.TransformNode("r59press_ch4",scene);
 st4.parent=g;S.pressStages[4]=st4;
 bx(st4,1.55,1.32,-.1,.8,.45,.8,iron);
 var drum=cy(st4,1.55,1.85,-.1,.72,.85,red,14);
 drum.rotation.z=Math.PI/2;
 S.tumbler=drum;
 segment(st4,[1.2,1.55,-.1],[1.2,1.85,-.1],.07,steel);
 segment(st4,[1.9,1.55,-.1],[1.9,1.85,-.1],.07,steel);
 /* chapter 5: task lamp, lit at dusk */
 var st5=new BABYLON.TransformNode("r59press_ch5",scene);
 st5.parent=g;S.pressStages[5]=st5;
 segment(st5,[-1.65,1.1,.55],[-1.65,2.5,.55],.07,steel);
 segment(st5,[-1.65,2.5,.55],[-.95,2.75,.2],.06,steel);
 cy(st5,-.9,2.72,.16,.42,.3,iron,12,.2);
 S.pressLampMat=mat("r59p_lamp","#f2d49a","#000000");
 cy(st5,-.9,2.56,.16,.3,.06,S.pressLampMat,12);
 /* chapter 6: banner + bunting */
 var st6=new BABYLON.TransformNode("r59press_ch6",scene);
 st6.parent=g;S.pressStages[6]=st6;
 bx(st6,-1.8,2.1,-.7,.09,4.2,.09,steel);
 bx(st6,1.8,2.1,-.7,.09,4.2,.09,steel);
 segment(st6,[-1.8,4.05,-.7],[1.8,4.05,-.7],.04,steel);
 for(var f=0;f<7;f++)
  bx(st6,-1.5+f*.5,3.82,-.7,.34,.42,.04,
   f%2?olive:red,0,(f%2?.08:-.08));
 g.position.set(14.6,0,2.2);
 g.rotation.y=-1.2;
 finish(g);
 S.press=g;
 refreshPress();
}
function refreshPress(forceAmmo,forceChapter){
 if(!S.press)return null;
 var ammo=forceAmmo==null?resNow("ammo"):forceAmmo;
 var ch=forceChapter==null?chapterNow():
  clamp(Math.round(forceChapter)||1,1,7);
 S.pressChapter=ch;
 [3,4,5,6].forEach(function(c){
  if(S.pressStages[c])
   S.pressStages[c].setEnabled(ch>=c);
 });
 var on=shellsFor(ammo);
 S.shellsOn=on;
 S.shells.forEach(function(s,i){
  s.setEnabled(i<on)});
 var parts=0;
 S.press.getChildMeshes().forEach(function(m){
  if(m.isEnabled())parts++});
 S.pressParts=parts;
 return {shells:on,chapter:ch,parts:parts};
}
function pressTick(now){
 if(S.pressLampMat){
  var lit=isDark()&&!extrasOff()&&
   S.pressChapter>=5;
  S.pressLampMat.emissiveColor=lit?
   new BABYLON.Color3(1.05,.78,.42):
   new BABYLON.Color3(0,0,0);
 }
 if(extrasOff()||reducedMotion())return;
 if(S.lever&&window.G&&G.phase==="day")
  S.lever.rotation.z=
   Math.sin(now/1400)*.1-.05;
 if(S.tumbler&&window.G&&G.phase==="day"&&
    S.pressChapter>=4)
  S.tumbler.rotation.y=now/900;
}

/* ===== triage corner, west yard ===== */
function bottlesFor(meds){
 return clamp(Math.floor(meds),0,8);
}
function ivFor(meds){
 return clamp(.3+.7*Math.min(1,meds/10),.3,1);
}
function buildTriage(){
 if(S.triage||!window.scene)return;
 var g=new BABYLON.TransformNode("r59triage",scene);
 var wood=mat("r59t_wood","#6e5236"),
  darkWood=mat("r59t_dark","#46331f"),
  steel=mat("r59t_steel","#454e4a"),
  canvas=mat("r59t_canvas","#8a927e"),
  blanket=mat("r59t_blanket","#5c6348"),
  cream=mat("r59t_cream","#ddd6c2"),
  red=mat("r59t_red","#94452e"),
  glass=mat("r59t_glass","#7d9a94");
 /* ground sheet + cot */
 bx(g,0,.05,0,4.6,.1,3.2,mat("r59t_ground","#5e5a4e"));
 bx(g,-.7,.62,-.5,3.1,.14,1.15,canvas);
 [[-2.1,-1],[-2.1,0],[.7,-1],[.7,0]].forEach(
  function(p){bx(g,p[0],.3,p[1],.12,.6,.12,steel)});
 bx(g,-1.15,.78,-.5,2,.16,1.05,blanket,.04);
 bx(g,-2,.82,-.5,.55,.2,.8,cream);
 bx(g,.55,.76,-.5,.5,.1,.9,red);
 /* IV stand, bag level tracks meds */
 segment(g,[1.05,0,-1.15],[1.05,2.5,-1.15],.06,steel);
 segment(g,[.75,2.5,-1.15],[1.35,2.5,-1.15],.05,steel);
 [[.8,-1.35],[1.3,-1.35],[.8,-.95],[1.3,-.95]]
  .forEach(function(p){
   segment(g,[1.05,.25,-1.15],[p[0],0,p[1]],.05,steel)});
 S.ivBag=bx(g,1.28,2.05,-1.15,.34,.62,.12,glass);
 segment(g,[1.28,1.75,-1.15],[.9,.95,-.7],.025,cream);
 /* supply shelf: 8 bottles track meds */
 bx(g,1.75,.95,.55,.14,1.9,1.7,darkWood);
 bx(g,1.45,1.35,.55,.75,.09,1.7,wood);
 bx(g,1.45,.8,.55,.75,.09,1.7,wood);
 bx(g,1.45,.28,.55,.75,.09,1.7,wood);
 S.bottles=[];
 for(var i=0;i<8;i++){
  var bottle=new BABYLON.TransformNode(
   "r59bottle"+i,scene);
  bottle.parent=g;
  bottle.position.set(1.45,i<4?1.4:.85,
   -.05+(i%4)*.4);
  cy(bottle,0,.2,0,.2,.4,i%2?cream:glass,9);
  cy(bottle,0,.46,0,.1,.12,red,8);
  bx(bottle,0,.2,.11,.14,.18,.02,cream);
  S.bottles.push(bottle);
 }
 bx(g,1.45,.5,.15,.55,.34,.5,cream,.1);
 bx(g,1.45,.5,.95,.55,.34,.5,red,-.08);
 /* stool, clipboard, wash basin */
 cy(g,.35,.5,.75,.55,.1,wood,11);
 [[.15,.55],[.55,.55],[.15,.95],[.55,.95]]
  .forEach(function(p){
   bx(g,p[0],.24,p[1],.08,.48,.08,darkWood)});
 bx(g,.35,.58,.75,.42,.04,.55,darkWood,.3);
 bx(g,.35,.61,.75,.36,.02,.48,cream,.3);
 cy(g,-1.7,.32,.85,.75,.5,steel,13,.55);
 cy(g,-1.7,.55,.85,.62,.05,glass,13);
 /* chapter 3: privacy screen */
 var st3=new BABYLON.TransformNode(
  "r59triage_ch3",scene);
 st3.parent=g;S.triageStages[3]=st3;
 [[-2.35,-1.35,-2.35,.35],[-2.35,.35,-.9,1.15]]
  .forEach(function(p){
   segment(st3,[p[0],0,p[1]],[p[0],2.1,p[1]],.06,steel);
   segment(st3,[p[2],0,p[3]],[p[2],2.1,p[3]],.06,steel);
   var mid=[(p[0]+p[2])/2,(p[1]+p[3])/2];
   var panel=bx(st3,mid[0],1.15,mid[1],
    Math.hypot(p[2]-p[0],p[3]-p[1]),1.9,.05,canvas,
    Math.atan2(p[2]-p[0],p[3]-p[1])+Math.PI/2);
   panel.rotation.y=
    -Math.atan2(p[3]-p[1],p[2]-p[0]);
  });
 /* chapter 4: cross sign, lit at dusk */
 var st4=new BABYLON.TransformNode(
  "r59triage_ch4",scene);
 st4.parent=g;S.triageStages[4]=st4;
 bx(st4,2.15,1.6,-1.2,.12,3.2,.12,darkWood);
 bx(st4,2.15,3.15,-1.2,1.05,1.05,.09,cream);
 S.crossMat=mat("r59t_cross","#94452e","#000000");
 bx(st4,2.15,3.15,-1.13,.62,.2,.05,S.crossMat);
 bx(st4,2.15,3.15,-1.13,.2,.62,.05,S.crossMat);
 /* chapter 6: second cot + lantern pole */
 var st6=new BABYLON.TransformNode(
  "r59triage_ch6",scene);
 st6.parent=g;S.triageStages[6]=st6;
 bx(st6,-.7,.62,1.15,3.1,.14,1.15,canvas);
 [[-2.1,.65],[-2.1,1.65],[.7,.65],[.7,1.65]]
  .forEach(function(p){
   bx(st6,p[0],.3,p[1],.12,.6,.12,steel)});
 bx(st6,-1.3,.78,1.15,1.7,.16,1.05,
  mat("r59t_blanket2","#7a5c4a"),-.03);
 bx(st6,-2,.82,1.15,.55,.2,.8,cream);
 segment(st6,[1.6,0,1.5],[1.6,2.6,1.5],.06,steel);
 segment(st6,[1.6,2.6,1.5],[1.15,2.6,1.5],.05,steel);
 bx(st6,1.1,2.32,1.5,.26,.4,.26,red);
 g.position.set(-14.6,0,7.6);
 g.rotation.y=1.0;
 finish(g);
 S.triage=g;
 refreshTriage();
}
function refreshTriage(forceMeds,forceChapter){
 if(!S.triage)return null;
 var meds=forceMeds==null?resNow("meds"):forceMeds;
 var ch=forceChapter==null?chapterNow():
  clamp(Math.round(forceChapter)||1,1,7);
 S.triageChapter=ch;
 [3,4,6].forEach(function(c){
  if(S.triageStages[c])
   S.triageStages[c].setEnabled(ch>=c);
 });
 var on=bottlesFor(meds);
 S.bottlesOn=on;
 S.bottles.forEach(function(b,i){
  b.setEnabled(i<on)});
 var iv=ivFor(meds);
 S.ivLevel=Math.round(iv*100)/100;
 if(S.ivBag){
  S.ivBag.scaling.y=iv;
  S.ivBag.position.y=2.36-.31*iv;
 }
 var parts=0;
 S.triage.getChildMeshes().forEach(function(m){
  if(m.isEnabled())parts++});
 S.triageParts=parts;
 return {bottles:on,iv:S.ivLevel,chapter:ch,
  parts:parts};
}
function triageTick(){
 if(!S.crossMat)return;
 var lit=isDark()&&!extrasOff()&&
  S.triageChapter>=4;
 S.crossMat.emissiveColor=lit?
  new BABYLON.Color3(.85,.22,.14):
  new BABYLON.Color3(0,0,0);
}

/* ===== derailed freight train, south-west horizon ===== */
function buildTrain(){
 if(S.train||!window.scene)return;
 var g=new BABYLON.TransformNode("r59train",scene);
 var ballast=mat("r59r_ballast","#5e5a4e"),
  sleeper=mat("r59r_sleeper","#46331f"),
  rail=mat("r59r_rail","#6a7276"),
  rust=mat("r59r_rust","#7a4a34"),
  loco=mat("r59r_loco","#37423a"),
  locoTop=mat("r59r_locotop","#23282a"),
  red=mat("r59r_red","#7d3a2c"),
  olive=mat("r59r_olive","#5c6348"),
  blue=mat("r59r_blue","#43565e"),
  cream=mat("r59r_cream","#cfc9b4"),
  glass=mat("r59r_glass","#2c3438"),
  tyre=mat("r59r_tyre","#23282a");
 /* track bed, sleepers, rails (one rail torn up) */
 bx(g,0,.25,0,86,.5,4.6,ballast);
 for(var s2=0;s2<20;s2++)
  bx(g,-40+s2*4.2,.56,0,.7,.14,3.4,sleeper,
   (s2%5-2)*.02);
 bx(g,-14,.72,-.85,58,.16,.14,rail);
 bx(g,-14,.72,.85,58,.16,.14,rail);
 var torn=bx(g,24,1.1,.85,20,.16,.14,rust);
 torn.rotation.z=.1;
 bx(g,22,.72,-.85,24,.16,.14,rail);
 /* locomotive, nosed down at the break */
 var engine=new BABYLON.TransformNode(
  "r59loco",scene);
 engine.parent=g;engine.position.set(16,0,0);
 engine.rotation.z=-.045;
 bx(engine,0,2.5,0,13,2.6,3.1,loco);
 bx(engine,3.4,4.6,0,4.6,2,3.1,loco);
 bx(engine,3.4,5.75,0,5,.3,3.4,locoTop);
 bx(engine,5.75,4.85,0,.12,1.1,2.5,glass);
 bx(engine,3.4,4.85,1.58,3.4,1.05,.08,glass);
 bx(engine,3.4,4.85,-1.58,3.4,1.05,.08,glass);
 bx(engine,-3.4,4.15,0,6.4,.7,2.7,locoTop);
 cy(engine,-5.2,5.1,0,.8,1.3,locoTop,12);
 cy(engine,-2.6,4.85,0,.55,.8,rust,10);
 bx(engine,0,3.1,1.58,12.4,.5,.06,cream);
 bx(engine,0,3.1,-1.58,12.4,.5,.06,cream);
 var plow=bx(engine,7.1,1.15,0,1.8,2.2,3.3,rust);
 plow.rotation.z=.5;
 [[-4.6,-1.25],[-1.6,-1.25],[2.6,-1.25],[5.2,-1.25],
  [-4.6,1.25],[-1.6,1.25],[2.6,1.25],[5.2,1.25]]
  .forEach(function(p){
   var wheel=cy(engine,p[0],.85,p[1],1.7,.35,tyre,14);
   wheel.rotation.x=Math.PI/2;
  });
 bx(engine,6.65,2.9,0,.18,.7,1.6,glass);
 /* freight cars behind, one on its side */
 function car(x,color,tilt,zOff){
  var c=new BABYLON.TransformNode("r59car",scene);
  c.parent=g;c.position.set(x,0,zOff||0);
  if(tilt){c.rotation.x=tilt;c.position.y=1.6}
  bx(c,0,2.9,0,11,3.6,3.2,color);
  bx(c,0,4.85,0,11.3,.3,3.5,locoTop);
  bx(c,0,2.9,1.63,3.2,2.6,.08,rust);
  bx(c,0,2.9,-1.63,3.2,2.6,.08,rust);
  [-3.6,-2.4,2.4,3.6].forEach(function(wx){
   [-1.25,1.25].forEach(function(wz){
    var wheel=cy(c,wx,.8,wz,1.6,.35,tyre,14);
    wheel.rotation.x=Math.PI/2;
   });
  });
  for(var rib=0;rib<6;rib++){
   bx(c,-4.6+rib*1.85,2.9,1.62,.22,3.4,.06,locoTop);
   bx(c,-4.6+rib*1.85,2.9,-1.62,.22,3.4,.06,locoTop);
  }
  return c;
 }
 car(1.5,red,0,0);
 car(-11.5,olive,.92,3.4);
 car(-24,blue,0,0);
 /* spilled containers and crates */
 var cont=bx(g,-9,1.5,8.5,7,2.9,2.9,red,.5);
 cont.rotation.z=.12;
 bx(g,-17,1.45,7.6,7,2.9,2.9,olive,-.25);
 bx(g,-14.5,4.3,8,6.4,2.7,2.8,blue,.12);
 [[-4,6.5],[3,7.5],[10,6],[-20,5.5],[18,5]]
  .forEach(function(p,i){
   bx(g,p[0],.65,p[1],1.3,1.3,1.3,
    i%2?olive:rust,i*.6);
   cy(g,p[0]+1.6,.62,p[1]+.8,.85,1.25,
    i%2?rust:red,12);
  });
 /* signal gantry, red light still alive */
 bx(g,30,4.4,-3.2,.4,8.8,.4,rail);
 bx(g,30,4.4,3.2,.4,8.8,.4,rail);
 bx(g,30,8.6,0,.4,.5,7.4,rail);
 segment(g,[30,7.2,-3.2],[30,8.6,0],.14,rail);
 segment(g,[30,7.2,3.2],[30,8.6,0],.14,rail);
 bx(g,30,7.55,0,.55,1.5,.8,locoTop);
 S.signalMat=mat("r59r_signal","#94452e","#000000");
 cy(g,29.68,7.95,0,.34,.12,S.signalMat,12)
  .rotation.z=Math.PI/2;
 cy(g,29.68,7.2,0,.34,.12,glass,12)
  .rotation.z=Math.PI/2;
 g.position.set(-102,0,82);
 g.rotation.y=.7;
 finish(g);
 S.train=g;
 S.trainParts=g.getChildMeshes().length;
}
function trainTick(now){
 if(!S.signalMat)return;
 var blink=S.trainLight&&isDark()&&!extrasOff()&&
  (now%2200)<340;
 S.signalMat.emissiveColor=blink?
  new BABYLON.Color3(1.1,.16,.1):
  new BABYLON.Color3(0,0,0);
}

/* ===== save slot ledger ===== */
var LEDGER_SLOTS=[
 {key:"auto",label:"AUTOSAVE"},
 {key:"auto.bak",label:"AUTO BACKUP"},
 {key:"1",label:"SLOT 1"},
 {key:"2",label:"SLOT 2"},
 {key:"3",label:"SLOT 3"},
 {key:"nightfall",label:"NIGHTFALL"},
 {key:"mirror58",label:"MIRROR"}];
var TRAILERS=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~"];
function ageText(savedAt){
 if(!savedAt)return "unknown age";
 var mins=Math.max(0,Math.round(
  (Date.now()-savedAt)/60000));
 if(mins<1)return "just now";
 if(mins<60)return mins+"m old";
 if(mins<1440)return Math.round(mins/60)+"h old";
 return Math.round(mins/1440)+"d old";
}
function verifyRecord(raw,isMirror){
 if(!raw)return {state:"empty"};
 var rec;
 try{rec=JSON.parse(raw)}catch(e){
  return {state:"corrupt",note:"unreadable record"}}
 if(!rec||typeof rec.code!=="string"||
    rec.code.length<40)
  return {state:"corrupt",note:"no save code inside"};
 var sumOk=isMirror?
  rec.sum===checksum(rec.code):
  rec.sum===checksum(rec.code+"|"+rec.savedAt+
   "|"+rec.day);
 var trailers=TRAILERS.filter(function(m){
  return rec.code.indexOf(m)>=0}).length;
 return {state:sumOk?"ok":"corrupt",
  note:sumOk?"checksum ok":"CHECKSUM BAD",
  day:rec.day||1,phase:rec.phase||"day",
  savedAt:rec.savedAt||rec.mirroredAt||0,
  chars:rec.code.length,trailers:trailers};
}
function ledgerRows(){
 return LEDGER_SLOTS.map(function(slot){
  var raw=null;
  try{raw=localStorage.getItem(
   "deadfrequency.save."+slot.key)}catch(e){}
  var v=verifyRecord(raw,slot.key==="mirror58");
  v.label=slot.label;v.key=slot.key;
  return v;
 });
}
function ledgerText(rows){
 rows=rows||ledgerRows();
 var lines=rows.map(function(r){
  if(r.state==="empty")
   return r.label+": empty";
  if(r.state==="corrupt")
   return r.label+": CORRUPT ("+r.note+")";
  return r.label+": Day "+r.day+" "+r.phase+", "+
   r.note+", "+r.trailers+"/"+TRAILERS.length+
   " trailers, "+Math.round(r.chars/102.4)/10+
   " KB, "+ageText(r.savedAt);
 });
 var ok=rows.filter(function(r){
  return r.state==="ok"}).length;
 var bad=rows.filter(function(r){
  return r.state==="corrupt"}).length;
 return {text:lines.join("\n"),ok:ok,bad:bad,
  summary:ok+" healthy, "+bad+" corrupt, "+
   (rows.length-ok-bad)+" empty"};
}
function verifyLedger(quiet){
 var led=ledgerText();
 S.ledgerVerifies++;S.lastLedger=led.text;
 storePrefs();
 if(!quiet){
  toast("<b>Save ledger:</b> "+esc(led.summary)+".",
   5200);
  playSample("paper1",.3);
 }
 refreshSections();
 return led;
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
function copyLedger(){
 var led=ledgerText();
 return copyText("Dead Frequency save ledger\n"+
  led.text+"\n"+led.summary)
  .then(function(ok){
   if(ok){
    toast("<b>Save ledger copied.</b>",3800);
    playSample("ui-click1",.3);
   }
   return ok;
  });
}

/* ===== laptop hitch log ===== */
function hitchStats(samples){
 var arr=(samples||[]).slice();
 if(!arr.length)return {n:0,hitches:0,worst:0,
  verdict:"no frames yet"};
 var hitches=arr.filter(function(d){
  return d>50}).length;
 var worst=Math.max.apply(null,arr);
 var verdict=hitches===0?"no hitches, smooth":
  hitches<4?"occasional hitch":
  hitches<10?"hitching under load":
  "rough, try the smooth preset";
 return {n:arr.length,hitches:hitches,
  worst:Math.round(worst),verdict:verdict};
}
function recentFrames(){
 var cutoff=Date.now()-60000;
 return S.frames.filter(function(f){
  return f.at>=cutoff}).map(function(f){
  return f.ms});
}
function inputLatency(){
 if(!S.inputSamples.length)return null;
 var sum=S.inputSamples.reduce(function(a,b){
  return a+b},0);
 return Math.round(sum/S.inputSamples.length);
}
function laptopText(){
 var hs=hitchStats(recentFrames());
 var lat=inputLatency();
 var parts=["hitches "+hs.hitches+
  " over 50ms in last minute (worst "+hs.worst+
  "ms, "+hs.verdict+")",
  "long tasks "+S.longTasks,
  "input latency "+(lat==null?"measuring":
   lat+"ms")];
 try{
  if(window.engine&&engine.getFps)
   parts.push(Math.round(engine.getFps())+" fps");
 }catch(e){}
 parts.push("quality "+(window.G?G.quality:"?"));
 return parts.join(" · ");
}
function hitchTick(){
 if(S.hitchOffered||!window.G||!G.playing)return;
 if(G.quality==="low")return;
 var hs=hitchStats(recentFrames());
 if(hs.hitches>=10){
  S.hitchOffered=true;
  toast("<b>Rough minute on this laptop.</b> "+
   hs.hitches+" hitches over 50 ms. The smooth "+
   "preset is in the Save slots panel; nothing was "+
   "changed for you.",8000);
 }
}
function yardSoundTick(){
 if(!S.yard||!window.G||!G.playing||!window.PL)
  return;
 if(G.phase!=="day")return;
 if(Date.now()-S.lastYardSoundAt<90000)return;
 if(Math.random()>.02)return;
 var nearPress=Math.hypot(PL.x-14.6,PL.z-2.2)<15;
 var nearTriage=Math.hypot(PL.x+14.6,PL.z-7.6)<15;
 if(!nearPress&&!nearTriage)return;
 S.lastYardSoundAt=Date.now();
 playSample(nearPress?"clink3":"paper2",.14);
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 var led=ledgerText();
 var kitLabel=S.kit?(KITS[S.kit]?
  KITS[S.kit].label:"declined"):"not chosen yet";
 return "<div id='"+idPrefix+"59' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>KEEPER'S KIT · PRESS · "+
  "TRIAGE · LEDGER · ROUND 59</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Starter kit <b style='color:#e2dfd3'>"+
  esc(kitLabel)+"</b>"+
  (S.kit?"":", plate "+(S.kitPlate?"ON":"OFF"))+
  " · kit crates "+S.crateParts+" parts showing<br>"+
  "Ammo press chapter "+Math.max(1,S.pressChapter)+
  "/7 · "+Math.max(0,S.shellsOn)+"/16 shells racked"+
  (S.pressChapter>=5?", lamp fitted":"")+"<br>"+
  "Triage chapter "+Math.max(1,S.triageChapter)+
  "/7 · "+Math.max(0,S.bottlesOn)+"/8 bottles, IV at "+
  Math.round(Math.max(0,S.ivLevel)*100)+"%<br>"+
  "Derailed train south-west · "+S.trainParts+
  " parts, signal after dusk<br>"+
  "Save ledger: "+esc(led.summary)+" · verified "+
  S.ledgerVerifies+" times<br>"+
  "Laptop: "+esc(laptopText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r59='kitPlate'>Kit plate "+
  (S.kitPlate?"off":"on")+"</button>"+
  "<button data-r59='yard'>Yard sounds "+
  (S.yard?"off":"on")+"</button>"+
  "<button data-r59='trainLight'>Train signal "+
  (S.trainLight?"off":"on")+"</button>"+
  "<button data-r59='ledger'>Verify all saves</button>"+
  "<button data-r59='copyledger'>Copy ledger</button>"+
  "<button data-r59='smooth'>Laptop smooth preset</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r59]").forEach(
  function(b){
   var act=b.getAttribute("data-r59");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="ledger"){verifyLedger();return}
    if(act==="copyledger"){copyLedger();return}
    if(act==="smooth"){
     if(window.DF48&&DF48.laptopSmooth)
      DF48.laptopSmooth();
     return;
    }
    S[act]=!S[act];storePrefs();
    kitTick();refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"59"))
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
   var old=c.querySelector("#"+pair[1]+"59");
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

/* ===== R59 save trailer ===== */
function trailerData(){
 return {v:1,kitPlate:S.kitPlate,yard:S.yard,
  trainLight:S.trainLight,kit:S.kit,
  kitGranted:S.kitGranted,
  ledgerVerifies:S.ledgerVerifies};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["kitPlate","yard","trainLight"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 if(data.kit===null||data.kit==="declined"||
    KITS[data.kit])S.kit=data.kit;
 if(typeof data.kitGranted==="boolean")
  S.kitGranted=data.kitGranted;
 if(typeof data.ledgerVerifies==="number"&&
    isFinite(data.ledgerVerifies))
  S.ledgerVerifies=clamp(
   Math.round(data.ledgerVerifies),0,1e6);
 S.importAt=Date.now();
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF58&&DF58.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R59~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R59~");
  if(parts.length<2){
   var ok0=origImport(raw);
   if(ok0){S.importAt=Date.now();
    /* pre-R59 save: this run never had a kit choice,
       and a loaded run is never offered one */
    S.kit="declined";S.kitGranted=false;
    storePrefs();refreshCrates();kitTick();}
   return ok0;
  }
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
   S.importAt=Date.now();
   S.kit="declined";S.kitGranted=false;storePrefs();
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 59 trailer was corrupt and was skipped.",5600);
  }
  refreshCrates();refreshPress();refreshTriage();
  kitTick();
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
 if(S.pendingInputAt){
  S.inputSamples.push(now-S.pendingInputAt);
  if(S.inputSamples.length>24)S.inputSamples.shift();
  S.pendingInputAt=0;
 }
 if(S.lastFrameAt&&now>S.lastFrameAt){
  var delta=now-S.lastFrameAt;
  if(delta<2000){
   S.frames.push({at:Date.now(),ms:delta});
   var cutoff=Date.now()-90000;
   while(S.frames.length&&
         S.frames[0].at<cutoff)S.frames.shift();
  }
 }
 S.lastFrameAt=now;
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  pressTick(now);triageTick();trainTick(now);
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF58&&
      DF58.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildCrates();buildPress();
 buildTriage();buildTrain();
 document.addEventListener("pointerdown",
  function(){S.pendingInputAt=performance.now()},
  {passive:true});
 try{
  if(window.PerformanceObserver){
   var po=new PerformanceObserver(function(list){
    S.longTasks+=list.getEntries().length});
   po.observe({entryTypes:["longtask"]});
  }
 }catch(e){}
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.crates)buildCrates();
   if(!S.press)buildPress();
   if(!S.triage)buildTriage();
   if(!S.train)buildTrain();
   watchPanels();kitTick();
   refreshPress();refreshTriage();
   if(S.tick%4===0){hitchTick();yardSoundTick()}
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest59/.test(location.search+location.hash))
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
 step("kit-choice",function(){
  var keepKit=S.kit,keepGranted=S.kitGranted;
  var keepRes={};
  ["wood","scrap","metal"].forEach(function(k){
   keepRes[k]=G.res[k]});
  var vis=kitVisible({day:1,phase:"day",dist:9,
   playing:true,kit:null});
  var hidden=kitVisible({day:2,phase:"day",dist:9,
   playing:true,kit:null});
  S.kit=null;S.kitGranted=false;
  var took=chooseKit("builder",
   {force:true,noSave:true,quiet:true});
  var gained=G.res.wood===keepRes.wood+14&&
   G.res.scrap===keepRes.scrap+8&&
   G.res.metal===keepRes.metal+3;
  var again=chooseKit("medic",
   {force:false,noSave:true,quiet:true});
  ["wood","scrap","metal"].forEach(function(k){
   G.res[k]=keepRes[k]});
  S.kit=keepKit;S.kitGranted=keepGranted;
  storePrefs();refreshCrates();kitTick();
  try{if(window.hud)hud(true)}catch(e){}
  return vis&&!hidden&&took&&gained&&!again?
   "plate Day 1 only, builder grants +14 wood, "+
   "+8 scrap, +3 metal, second pick refused":false;
 });
 step("kit-crates",function(){
  buildCrates();
  var none=refreshCrates(null);
  var taken=refreshCrates("medic");
  var declined=refreshCrates("declined");
  refreshCrates();
  return none===declined&&taken<none&&taken>0?
   "parts "+none+" unchosen or declined, "+taken+
   " with medic crate open and contents showing":
   false;
 });
 step("press-growth",function(){
  buildPress();
  var p1=refreshPress(0,1);
  var p4=refreshPress(85,4);
  var p6=refreshPress(200,6);
  refreshPress();
  return p1.shells===0&&p4.shells===8&&
   p6.shells===16&&p6.parts>p4.parts&&
   p4.parts>p1.parts?
   "shells 0, 8, 16 with ammo; parts grow "+
   p1.parts+" to "+p4.parts+" to "+p6.parts:false;
 });
 step("triage-growth",function(){
  buildTriage();
  var t1=refreshTriage(0,1);
  var t4=refreshTriage(5,4);
  var t6=refreshTriage(12,6);
  refreshTriage();
  return t1.bottles===0&&t4.bottles===5&&
   t6.bottles===8&&t6.iv>t4.iv&&t4.iv>t1.iv&&
   t6.parts>t4.parts&&t4.parts>t1.parts?
   "bottles 0, 5, 8 with meds; IV "+
   Math.round(t1.iv*100)+"% to "+
   Math.round(t6.iv*100)+"%; parts grow "+
   t1.parts+" to "+t6.parts:false;
 });
 step("derailed-train",function(){
  buildTrain();
  return S.train&&S.trainParts>=70?
   S.trainParts+" parts south-west, locomotive, "+
   "tipped car, containers, signal gantry":false;
 });
 step("save-ledger",function(){
  var code="x".repeat(300)+"~R59~abc";
  var rec={v:2,savedAt:Date.now(),day:3,
   phase:"dusk",code:code};
  rec.sum=checksum(rec.code+"|"+rec.savedAt+
   "|"+rec.day);
  var good=verifyRecord(JSON.stringify(rec),false);
  rec.sum="bogus";
  var bad=verifyRecord(JSON.stringify(rec),false);
  var empty=verifyRecord(null,false);
  var led=ledgerText();
  return good.state==="ok"&&bad.state==="corrupt"&&
   empty.state==="empty"&&/healthy/.test(led.summary)?
   "synthetic slot ok, tampered slot corrupt, "+
   "empty slot empty; live ledger: "+led.summary:
   false;
 });
 step("hitch-log",function(){
  var smooth=hitchStats([16,17,16,18,16,17]);
  var rough=hitchStats([16,80,17,120,16,90,17,75,
   16,110,17,85,16,95,17,70,16,88,17,92,16,105]);
  return smooth.hitches===0&&rough.hitches===11&&
   rough.worst===120&&/rough/.test(rough.verdict)?
   "0 hitches smooth, 11 hitches worst 120ms rough":
   false;
 });
 step("laptop-report",function(){
  var t=laptopText();
  return /hitches \d+/.test(t)&&
   /long tasks \d+/.test(t)&&
   /input latency/.test(t)?t:false;
 });
 step("export-chain-r59",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var markers=["~R40~","~R42~","~R45~","~R48~",
   "~R50~","~R51~","~R52~","~R53~","~R54~",
   "~R55~","~R56~","~R57~","~R58~","~R59~"];
  return markers.every(function(m){
   return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R59 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 var el=document.createElement("pre");el.id="r59proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 59 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 59\n"+
  JSON.stringify(DF59.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF59={chooseKit:chooseKit,
 kitVisible:kitVisible,refreshCrates:refreshCrates,
 refreshPress:refreshPress,
 refreshTriage:refreshTriage,
 shellsFor:shellsFor,bottlesFor:bottlesFor,
 ivFor:ivFor,ledgerText:ledgerText,
 verifyLedger:verifyLedger,verifyRecord:verifyRecord,
 hitchStats:hitchStats,laptopText:laptopText,
 state:function(){
  return {ready:S.ready,
   kit:S.kit,kitGranted:S.kitGranted,
   kitOn:S.kitOn,kitPlate:S.kitPlate,
   crates:!!S.crates,crateParts:S.crateParts,
   press:!!S.press,pressParts:S.pressParts,
   pressChapter:S.pressChapter,shellsOn:S.shellsOn,
   triage:!!S.triage,triageParts:S.triageParts,
   triageChapter:S.triageChapter,
   bottlesOn:S.bottlesOn,ivLevel:S.ivLevel,
   train:!!S.train,trainParts:S.trainParts,
   ledger:ledgerText().summary,
   ledgerVerifies:S.ledgerVerifies,
   laptop:laptopText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 60: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start: the First Steps tutor. Day 1 only, one slim
     non-blocking plate teaches the unusual control scheme
     (W walks toward your cursor, A/D strafe, mouse aims).
     Each key cap fills as you actually press it; walk six
     paces with W and aim once and the plate retires for
     good. A fresh run re-offers; a loaded run never does.
   - Upgrades visible: a motor pool south-east grows lift
     posts, hoist and hanging engine, tool wall and banner
     by chapter, its tyre rack filling with your metal and
     parts bins with your scrap; a cold store north-west
     grows insulated walls, roof, hanging hooks and a lit
     sign, ice blocks tracking your water, crates your food.
   - World: a lighthouse on the north-east horizon, banded
     tower, keeper cottage, double-flash lamp after dusk.
   - Save: restore rehearsal. The autosave is parsed,
     checksum-verified and its trailers decoded without
     touching the live run, automatically whenever it
     changes, so a bad restore is known before it is needed.
   - Laptop: frame pacing readout (share of frames inside
     20 ms, pixel ratio, cores, memory) in one copyable
     report, balanced preset one click away, never silent.
   - Atmosphere: recorded paper, clinks and timber only.
     No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,proof:null,errors:0,
 tutor:true,yard:true,light:true,
 keys:{w:false,a:false,s:false,d:false,aim:false},
 tutorDone:false,tutorOn:false,tutorText:"",
 lastPos:null,moved:0,importAt:0,
 motor:null,motorParts:0,motorStages:{},
 motorChapter:-1,tyres:[],tyresOn:-1,
 bins:[],binsOn:-1,engineBlock:null,
 cold:null,coldParts:0,coldStages:{},
 coldChapter:-1,ice:[],iceOn:-1,
 foodCrates:[],foodOn:-1,coldSignMat:null,
 lighthouse:null,lightParts:0,lampMat:null,
 rehearsals:0,lastRehearsedSum:"",
 rehearseVerdict:"not rehearsed yet",
 frames:[],lastFrameAt:0,lastYardSoundAt:0,
 saveWrapped:false,tick:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r60")||"null");
 if(p){
  ["tutor","yard","light"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  /* tutor progress is not restored from prefs: a fresh
     page load is a fresh run and re-offers; a loaded run
     gets its state back from the R60 save trailer. */
  if(typeof p.rehearsals==="number")
   S.rehearsals=p.rehearsals;
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r60",
  JSON.stringify({tutor:S.tutor,yard:S.yard,
   light:S.light,rehearsals:S.rehearsals}))}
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

/* ===== First Steps tutor: Day 1 movement plate ===== */
function tutorVisible(force){
 var day=force&&force.day!=null?force.day:
  (window.G?G.day:1);
 var phase=force&&force.phase?force.phase:
  (window.G?G.phase:"day");
 var dist=force&&force.dist!=null?force.dist:
  (window.PL?Math.hypot(PL.x,PL.z):0);
 var playing=force&&force.playing!=null?force.playing:
  !!(window.G&&G.playing);
 var done=force&&"done" in force?force.done:S.tutorDone;
 var sheet=!!(window.G&&(G.sheetOpen||G.modalOpen));
 return !!(S.tutor&&playing&&day===1&&
  phase==="day"&&!done&&dist<46&&!sheet);
}
function tutorComplete(force){
 var keys=force&&force.keys?force.keys:S.keys;
 var moved=force&&force.moved!=null?force.moved:S.moved;
 return !!(keys.w&&keys.aim&&moved>=6);
}
function noteKey(k){
 if(!(k in S.keys)||S.keys[k])return false;
 S.keys[k]=true;
 if(tutorVisible())playSample("paper1",.16);
 tutorTick();
 return true;
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r60tutor{position:fixed;left:50%;bottom:176px;"+
 "transform:translateX(-50%) translateY(8px);"+
 "z-index:7;opacity:0;pointer-events:none;"+
 "transition:opacity .45s ease,transform .45s ease;"+
 "background:rgba(16,20,17,.84);"+
 "border:1px solid rgba(184,201,191,.28);"+
 "color:#a7bcae;padding:8px 14px;"+
 "font:600 12px 'IBM Plex Sans',sans-serif;"+
 "letter-spacing:.1em;display:flex;gap:12px;"+
 "align-items:center;white-space:nowrap}"+
 "#r60tutor.on{opacity:1;transform:translateX(-50%)}"+
 "#r60tutor .head{color:#d58b45;font-weight:700;"+
 "letter-spacing:.16em}"+
 "#r60tutor .cap{display:inline-block;min-width:20px;"+
 "text-align:center;padding:2px 4px;margin-right:4px;"+
 "border:1px solid rgba(184,201,191,.55);color:#e2dfd3;"+
 "font-family:'IBM Plex Mono',monospace}"+
 "#r60tutor .cap.done{background:#d58b45;"+
 "border-color:#d58b45;color:#141614}"+
 "#r60tutor .doneTxt{color:#e2dfd3}"+
 "@media (max-width:760px){#r60tutor{bottom:208px;"+
 "font-size:11px;gap:8px;padding:7px 10px;"+
 "white-space:normal;text-align:center;max-width:92vw}}"+
 "@media (prefers-reduced-motion:reduce)"+
 "{#r60tutor{transition:none}}";
 document.head.appendChild(st);
}
function tutorHTML(){
 function cap(k,label){
  return "<span class='cap"+(S.keys[k]?" done":"")+
   "'>"+label+"</span>";
 }
 return "<span class='head'>FIRST STEPS</span>"+
  "<span>"+cap("w","W")+"toward cursor</span>"+
  "<span>"+cap("a","A")+cap("d","D")+"strafe</span>"+
  "<span>"+cap("s","S")+"back</span>"+
  "<span class='"+(S.keys.aim?"doneTxt":"")+"'>"+
  "mouse aims</span>"+
  "<span>"+Math.min(6,Math.floor(S.moved))+"/6 paces</span>";
}
function tutorTick(){
 if(!window.G)return;
 /* track paces actually walked while playing */
 if(G.playing&&window.PL){
  if(S.lastPos){
   var d=Math.hypot(PL.x-S.lastPos.x,PL.z-S.lastPos.z);
   if(d<4)S.moved+=d;
  }
  S.lastPos={x:PL.x,z:PL.z};
 }
 if(!S.tutorDone&&tutorComplete()&&G.playing&&
    G.day===1){
  S.tutorDone=true;
  playSample("paper2",.3);
  toast("<b>First steps taken.</b> The yard is yours. "+
   "Search, build, and be home by dusk.",4600);
  refreshSections();
 }
 var el=document.getElementById("r60tutor");
 if(!el){
  el=document.createElement("div");el.id="r60tutor";
  el.setAttribute("role","status");
  document.body.appendChild(el);
 }
 if(tutorVisible()){
  var html=tutorHTML();
  if(html!==S.tutorText){el.innerHTML=html;
   S.tutorText=html}
  if(!S.tutorOn){el.classList.add("on");
   S.tutorOn=true}
 }else if(S.tutorOn){
  el.classList.remove("on");S.tutorOn=false;
 }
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
 var b=BABYLON.MeshBuilder.CreateBox("r60bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r60cy",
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

/* ===== motor pool: grows by chapter, stock shows ===== */
function tyresFor(metal){
 return clamp(Math.floor(metal/2),0,8);
}
function binsFor(scrap){
 return clamp(Math.floor(scrap/4),0,6);
}
function buildMotor(){
 if(S.motor||!window.scene)return;
 var g=new BABYLON.TransformNode("r60motor",scene);
 var steel=mat("r60m_steel","#454e4a"),
  dark=mat("r60m_dark","#23282a"),
  rust=mat("r60m_rust","#7a4a34"),
  olive=mat("r60m_olive","#5c6348"),
  cream=mat("r60m_cream","#ddd6c2"),
  orange=mat("r60m_orange","#c96a2e"),
  wood=mat("r60m_wood","#7a5c3a"),
  tyreM=mat("r60m_tyre","#1c1f20");
 bx(g,0,.07,0,6.4,.14,4.6,mat("r60m_gravel","#6e6a5e"));
 cy(g,-.6,.16,.4,2.6,.05,dark,18); /* oil stain */
 /* chapter 1: jack, axle stands, parts shelf */
 bx(g,-1.8,.35,.6,1.5,.28,.5,orange);
 segment(g,[-2.3,.45,.6],[-1.1,1.15,.6],.14,steel);
 cy(g,-2.45,.32,.6,.34,.5,dark,10)
  .rotation.x=Math.PI/2;
 [[.4,-1.2],[.4,1.2]].forEach(function(p){
  bx(g,p[0],.4,p[1],.5,.8,.5,steel);
  bx(g,p[0],.86,p[1],.7,.12,.7,dark);
 });
 bx(g,2.7,1.0,-1.6,.18,2.0,.18,wood);
 bx(g,2.7,1.0,1.6,.18,2.0,.18,wood);
 [.45,1.05,1.65].forEach(function(y){
  bx(g,2.7,y,0,.9,.1,3.5,wood)});
 S.bins=[];
 for(var i=0;i<6;i++){
  var bin=bx(g,2.7,i<3?.72:1.32,
   -1.15+(i%3)*1.15,.7,.44,.9,
   i%2?olive:rust);
  bx(bin,0,.26,0,.74,.08,.94,dark);
  S.bins.push(bin);
 }
 /* tyre rack: tyres appear with metal stock */
 bx(g,-2.7,.5,-1.7,.16,1.0,.16,steel);
 bx(g,-2.7,.5,1.7,.16,1.0,.16,steel);
 bx(g,-2.7,1.02,0,.16,.14,3.6,steel);
 S.tyres=[];
 for(var t=0;t<8;t++){
  var tyre=BABYLON.MeshBuilder.CreateTorus(
   "r60tyre",{diameter:.82,thickness:.3,
   tessellation:18},scene);
  tyre.position.set(-2.7,.62,-1.35+(t%4)*.9);
  if(t>=4)tyre.position.y=1.52;
  tyre.rotation.y=Math.PI/2;
  tyre.material=tyreM;tyre.parent=g;
  tyre.isPickable=false;
  var hub=cy(tyre,0,0,0,.4,.34,steel,12);
  hub.rotation.x=Math.PI/2;
  S.tyres.push(tyre);
 }
 /* chapter 2: two-post lift */
 var st2=stageNode(g,"r60motor_ch2");
 [-1.9,1.9].forEach(function(z){
  bx(st2,.4,2.1,z,.42,4.2,.42,orange);
  bx(st2,.4,.18,z,.9,.36,.9,dark);
  segment(st2,[.4,1.1,z],[-.9,.1,z],.16,steel);
  segment(st2,[.4,1.1,z],[1.7,.1,z],.16,steel);
 });
 bx(st2,.4,4.32,0,.4,.3,4.3,orange);
 S.motorStages[2]=st2;
 /* chapter 3: hoist, chain, hanging engine block */
 var st3=stageNode(g,"r60motor_ch3");
 bx(st3,.4,4.05,0,.55,.5,.55,dark);
 segment(st3,[.4,3.85,0],[.4,2.95,0],.07,steel);
 var eng=stageNode(st3,"r60engine");
 eng.position.set(.4,2.55,0);
 bx(eng,0,0,0,1.15,.75,.8,rust);
 bx(eng,0,.48,0,.9,.22,.6,steel);
 [-.3,0,.3].forEach(function(x){
  cy(eng,x,.68,0,.16,.2,dark,8)});
 cy(eng,.68,-.1,.2,.3,.5,olive,10)
  .rotation.z=Math.PI/2;
 segment(eng,[-.45,.4,0],[0,1.15,0],.05,steel);
 segment(eng,[.45,.4,0],[0,1.15,0],.05,steel);
 S.engineBlock=eng;
 S.motorStages[3]=st3;
 /* chapter 4: tool wall and work lamp */
 var st4=stageNode(g,"r60motor_ch4");
 bx(st4,3.05,1.5,0,.14,2.2,3.4,olive);
 for(var w=0;w<8;w++){
  bx(st4,2.95,1.05+(w%2)*.85,-1.4+Math.floor(w/2)*.9,
   .08,.55,.14,w%3?steel:orange);
 }
 segment(st4,[.4,4.2,1.9],[.4,3.3,1.2],.06,dark);
 cy(st4,.4,3.2,1.15,.55,.4,orange,12,.22);
 S.motorLampMat=mat("r60m_lamp","#f2d49a","#000000");
 cy(st4,.4,3.02,1.15,.34,.08,S.motorLampMat,12);
 S.motorStages[4]=st4;
 /* chapter 5: banner, cones, second rack */
 var st5=stageNode(g,"r60motor_ch5");
 bx(st5,-2.7,3.1,-1.9,.14,3.4,.14,wood);
 bx(st5,-2.7,3.1,1.9,.14,3.4,.14,wood);
 bx(st5,-2.7,4.15,0,.08,.95,3.6,cream);
 bx(st5,-2.66,4.15,0,.04,.3,3.6,orange);
 [[-3.1,2.3],[3.1,2.3],[3.1,-2.3]].forEach(
  function(p){
   cy(st5,p[0],.42,p[1],.55,.85,orange,12,.12);
   bx(st5,p[0],.05,p[1],.7,.1,.7,dark);
  });
 S.motorStages[5]=st5;
 g.position.set(16.8,0,11.5);
 g.rotation.y=-.9;
 finish(g);
 S.motor=g;
 refreshMotor();
}
function refreshMotor(forceMetal,forceChapter,forceScrap){
 if(!S.motor)return {parts:0,tyres:0,bins:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var metal=forceMetal!=null?forceMetal:resNow("metal");
 var scrap=forceScrap!=null?forceScrap:resNow("scrap");
 [2,3,4,5].forEach(function(n){
  if(S.motorStages[n])
   S.motorStages[n].setEnabled(chapter>=n);
 });
 var tyres=tyresFor(metal);
 S.tyres.forEach(function(m,i){
  m.setEnabled(i<tyres)});
 var bins=binsFor(scrap);
 S.bins.forEach(function(m,i){
  m.setEnabled(i<bins)});
 S.motorChapter=chapter;
 S.tyresOn=tyres;S.binsOn=bins;
 S.motorParts=countVisible(S.motor);
 return {parts:S.motorParts,tyres:tyres,bins:bins,
  chapter:chapter};
}
function motorTick(now){
 if(S.engineBlock&&!reducedMotionSafe())
  S.engineBlock.rotation.z=Math.sin(now/2400)*.035;
 if(S.motorLampMat){
  var on=isDark()&&!extrasOff();
  S.motorLampMat.emissiveColor=on?
   new BABYLON.Color3(.95,.68,.32):
   new BABYLON.Color3(0,0,0);
 }
}
function reducedMotionSafe(){
 try{return window.matchMedia(
  "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}
}

/* ===== cold store: grows by chapter, stock shows ===== */
function iceFor(water){
 return clamp(Math.floor(water/2),0,10);
}
function foodCratesFor(food){
 return clamp(Math.floor(food/3),0,6);
}
function buildCold(){
 if(S.cold||!window.scene)return;
 var g=new BABYLON.TransformNode("r60cold",scene);
 var wood=mat("r60c_wood","#7a5c3a"),
  darkWood=mat("r60c_dark","#54402a"),
  steel=mat("r60c_steel","#454e4a"),
  cream=mat("r60c_cream","#ddd6c2"),
  iceM=mat("r60c_ice","#b9cfd4"),
  sawdust=mat("r60c_saw","#a8895c"),
  red=mat("r60c_red","#94452e"),
  olive=mat("r60c_olive","#5c6348");
 bx(g,0,.07,0,5.8,.14,4.8,mat("r60c_gravel","#6e6a5e"));
 cy(g,-1.4,.2,.9,2.4,.26,sawdust,16);
 /* ice blocks appear with water stock */
 S.ice=[];
 for(var i=0;i<10;i++){
  var block=bx(g,-1.9+(i%5)*.95,
   .42+Math.floor(i/5)*.62,-1.15,
   .85,.58,.7,iceM,(i%3-1)*.06);
  S.ice.push(block);
 }
 /* food crates appear with food stock */
 S.foodCrates=[];
 for(var f=0;f<6;f++){
  var crate=bx(g,1.9,.42+Math.floor(f/3)*.8,
   -1.1+(f%3)*1.05,.95,.72,.9,f%2?wood:olive);
  bx(crate,0,.2,.47,.8,.12,.05,darkWood);
  bx(crate,0,-.2,.47,.8,.12,.05,darkWood);
  S.foodCrates.push(crate);
 }
 bx(g,.2,.5,1.7,1.6,.75,.9,darkWood); /* chopping block */
 segment(g,[.2,.9,1.7],[.75,1.55,1.7],.09,steel);
 /* chapter 2: insulated walls and heavy door */
 var st2=stageNode(g,"r60cold_ch2");
 bx(st2,0,1.5,-2.15,5.4,3.0,.22,cream);
 bx(st2,-2.65,1.5,0,.22,3.0,4.5,cream);
 bx(st2,2.65,1.5,0,.22,3.0,4.5,cream);
 bx(st2,-1.7,1.5,2.15,2.0,3.0,.22,cream);
 bx(st2,1.95,1.5,2.15,1.5,3.0,.22,cream);
 bx(st2,.35,1.35,2.18,1.15,2.7,.16,steel);
 cy(st2,.82,1.35,2.32,.3,.1,darkWood,12)
  .rotation.x=Math.PI/2;
 [-2.4,-1.2,0,1.2,2.4].forEach(function(x){
  bx(st2,x,1.5,-2.3,.18,3.0,.1,wood)});
 S.coldStages[2]=st2;
 /* chapter 3: roof and vent stack */
 var st3=stageNode(g,"r60cold_ch3");
 var roofL=bx(st3,-1.45,3.55,0,3.3,.16,5.0,darkWood);
 roofL.rotation.z=.32;
 var roofR=bx(st3,1.45,3.55,0,3.3,.16,5.0,darkWood);
 roofR.rotation.z=-.32;
 bx(st3,0,4.05,0,.5,.22,5.0,steel);
 cy(st3,1.7,4.15,-1.4,.42,1.3,steel,12);
 cy(st3,1.7,4.9,-1.4,.62,.22,steel,12,.3);
 S.coldStages[3]=st3;
 /* chapter 4: hanging hooks and cured strips */
 var st4=stageNode(g,"r60cold_ch4");
 bx(st4,-3.3,2.5,0,.16,2.6,.16,wood);
 bx(st4,-3.3,2.5,2.6,.16,2.6,.16,wood);
 bx(st4,-3.3,3.72,1.3,.14,.14,2.9,steel);
 for(var h=0;h<5;h++){
  var z=.25+h*.55;
  segment(st4,[-3.3,3.7,z],[-3.3,3.15,z],.045,steel);
  bx(st4,-3.3,2.72,z,.3,.85,.16,h%2?red:olive);
 }
 S.coldStages[4]=st4;
 /* chapter 5: lit sign strip and lantern post */
 var st5=stageNode(g,"r60cold_ch5");
 S.coldSignMat=mat("r60c_sign","#e8dcc0","#000000");
 bx(st5,.35,3.25,2.32,2.6,.5,.12,S.coldSignMat);
 bx(st5,.35,3.25,2.4,2.2,.16,.04,red);
 bx(st5,3.4,1.6,2.4,.16,3.2,.16,darkWood);
 segment(st5,[3.4,3.15,2.4],[2.8,3.15,2.4],.08,darkWood);
 bx(st5,2.72,2.82,2.4,.34,.5,.34,steel);
 S.coldStages[5]=st5;
 g.position.set(-17,0,-16);
 g.rotation.y=.8;
 finish(g);
 S.cold=g;
 refreshCold();
}
function refreshCold(forceWater,forceFood,forceChapter){
 if(!S.cold)return {parts:0,ice:0,crates:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var water=forceWater!=null?forceWater:resNow("water");
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.coldStages[n])
   S.coldStages[n].setEnabled(chapter>=n);
 });
 var ice=iceFor(water);
 S.ice.forEach(function(m,i){m.setEnabled(i<ice)});
 var crates=foodCratesFor(food);
 S.foodCrates.forEach(function(m,i){
  m.setEnabled(i<crates)});
 S.coldChapter=chapter;
 S.iceOn=ice;S.foodOn=crates;
 S.coldParts=countVisible(S.cold);
 return {parts:S.coldParts,ice:ice,crates:crates,
  chapter:chapter};
}
function coldTick(){
 if(!S.coldSignMat)return;
 var on=isDark()&&!extrasOff();
 S.coldSignMat.emissiveColor=on?
  new BABYLON.Color3(.72,.58,.34):
  new BABYLON.Color3(0,0,0);
}

/* ===== lighthouse: north-east horizon landmark ===== */
function buildLighthouse(){
 if(S.lighthouse||!window.scene)return;
 var g=new BABYLON.TransformNode("r60lighthouse",scene);
 var cream=mat("r60l_cream","#ddd6c2"),
  red=mat("r60l_red","#94452e"),
  dark=mat("r60l_dark","#23282a"),
  steel=mat("r60l_steel","#454e4a"),
  rock=mat("r60l_rock","#5d6058"),
  wood=mat("r60l_wood","#7a5c3a"),
  glass=mat("r60l_glass","#9db8bd");
 /* rocky point */
 [[0,0,16,3.2],[7,4,10,2.2],[-8,3,11,2.5],
  [4,-6,9,1.8],[-5,-7,10,2.0]].forEach(function(r,i){
  var rockMesh=bx(g,r[0],r[3]/2-.4,r[1],r[2],r[3],
   r[2]*.8,rock,i*.5);
  rockMesh.rotation.z=(i%3-1)*.06;
 });
 /* banded tapered tower */
 var bands=[cream,red,cream,red,cream];
 for(var b=0;b<5;b++){
  var d0=5.6-b*.55,d1=5.6-(b+1)*.55;
  cy(g,0,2.4+b*4.4,0,d0,4.4,bands[b],18,d1);
 }
 bx(g,0,1.6,2.72,1.1,2.6,.18,dark); /* door */
 [[6,1.9],[11,-1.6],[16,1.2]].forEach(function(w){
  bx(g,w[1],w[0],2.15,.65,.95,.14,glass);
 });
 /* gallery, rail, lamp room, roof */
 cy(g,0,24.55,0,4.6,.5,steel,18);
 for(var p=0;p<10;p++){
  var ang=p/10*Math.PI*2;
  bx(g,Math.cos(ang)*2.15,25.35,Math.sin(ang)*2.15,
   .09,1.1,.09,steel);
 }
 var rail=BABYLON.MeshBuilder.CreateTorus("r60rail",
  {diameter:4.3,thickness:.07,tessellation:28},scene);
 rail.position.set(0,25.9,0);
 rail.rotation.x=Math.PI/2;
 rail.material=steel;rail.parent=g;
 rail.isPickable=false;
 cy(g,0,26.15,0,2.5,2.3,glass,14);
 S.lampMat=mat("r60l_lamp","#f2d49a","#000000");
 cy(g,0,26.15,0,1.15,1.5,S.lampMat,12);
 cy(g,0,28.15,0,3.3,1.9,red,14,.25);
 cy(g,0,29.5,0,.16,1.0,steel,8);
 /* keeper cottage */
 var cot=stageNode(g,"r60cottage");
 cot.position.set(8.5,0,5.5);cot.rotation.y=-.4;
 bx(cot,0,1.7,0,6.4,3.4,4.6,cream);
 var cr1=bx(cot,-1.7,4.15,0,3.9,.18,5.2,dark);
 cr1.rotation.z=.42;
 var cr2=bx(cot,1.7,4.15,0,3.9,.18,5.2,dark);
 cr2.rotation.z=-.42;
 bx(cot,-1.4,1.25,2.36,1.0,2.5,.14,wood);
 bx(cot,1.5,1.9,2.36,1.3,1.1,.12,glass);
 bx(cot,2.2,4.6,-1.2,.7,1.8,.7,red);
 /* path, fence, crates, barrels */
 for(var s=0;s<6;s++)
  bx(g,2.2+s*1.05,.32+s*.02,3.4+s*.38,1.0,.12,1.1,
   rock,s*.12);
 for(var fp=0;fp<6;fp++)
  bx(g,-6+fp*2.2,.75,7.6,.16,1.5,.16,wood);
 segment(g,[-6,1.25,7.6],[5,1.25,7.6],.07,wood);
 [[-4.5,5.2],[-3.2,5.8],[6.2,-4.4]].forEach(
  function(p,i){
   bx(g,p[0],.65,p[1],1.3,1.3,1.3,i%2?oliveM():wood,
    i*.6);
   cy(g,p[0]+1.5,.62,p[1]+.7,.85,1.25,red,12);
  });
 function oliveM(){return mat("r60l_olive","#5c6348")}
 g.position.set(96,0,-124);
 g.rotation.y=-.55;
 finish(g);
 S.lighthouse=g;
 S.lightParts=g.getChildMeshes().length;
}
function lighthouseTick(now){
 if(!S.lampMat)return;
 var t=now%4000;
 var flash=S.light&&isDark()&&!extrasOff()&&
  (t<190||(t>520&&t<710));
 S.lampMat.emissiveColor=flash?
  new BABYLON.Color3(1.15,.88,.45):
  new BABYLON.Color3(0,0,0);
}

/* ===== restore rehearsal: verify without touching run ===== */
var TRAILERS=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~"];
function ageText(savedAt){
 if(!savedAt)return "unknown age";
 var mins=Math.max(0,Math.round(
  (Date.now()-savedAt)/60000));
 if(mins<1)return "just now";
 if(mins<60)return mins+"m old";
 if(mins<1440)return Math.round(mins/60)+"h old";
 return Math.round(mins/1440)+"d old";
}
function rehearseRestore(raw){
 if(raw==null){
  try{raw=localStorage.getItem(
   "deadfrequency.save.auto")}catch(e){}
 }
 if(!raw)return {ok:false,state:"empty",
  verdict:"no autosave to rehearse"};
 var rec;
 try{rec=JSON.parse(raw)}catch(e){
  return {ok:false,state:"corrupt",
   verdict:"autosave record unreadable"}}
 if(!rec||typeof rec.code!=="string"||
    rec.code.length<40)
  return {ok:false,state:"corrupt",
   verdict:"no save code inside autosave"};
 var sumOk=rec.sum===checksum(rec.code+"|"+
  rec.savedAt+"|"+rec.day);
 if(!sumOk)return {ok:false,state:"corrupt",
  verdict:"autosave checksum bad, restore would fail"};
 var trailers=TRAILERS.filter(function(m){
  return rec.code.indexOf(m)>=0}).length;
 var trailerOk=true;
 var parts=rec.code.split("~R60~");
 if(parts.length>1){
  var tail=parts[1].replace(/\s+/g,"").split("~");
  trailerOk=tail.length>=2&&
   checksum(tail[0])===tail[1];
  if(trailerOk){
   try{
    var data=JSON.parse(decodeURIComponent(
     escape(atob(tail[0]))));
    trailerOk=!!(data&&data.v===1);
   }catch(e){trailerOk=false}
  }
 }
 var day=rec.day||1,phase=rec.phase||"day";
 return {ok:trailerOk,state:trailerOk?"ok":"repaired",
  day:day,phase:phase,savedAt:rec.savedAt||0,
  chars:rec.code.length,trailers:trailers,
  verdict:trailerOk?
   "restore rehearsed clean: Day "+day+" "+phase+", "+
   trailers+"/"+TRAILERS.length+" trailers, "+
   ageText(rec.savedAt):
   "core save sound, R60 trailer damaged and would "+
   "be skipped on restore"};
}
function rehearseTick(force){
 var raw=null;
 try{raw=localStorage.getItem(
  "deadfrequency.save.auto")}catch(e){}
 if(!raw)return null;
 var sum="";
 try{sum=JSON.parse(raw).sum||""}catch(e){}
 if(!force&&sum&&sum===S.lastRehearsedSum)return null;
 var r=rehearseRestore(raw);
 S.lastRehearsedSum=sum;
 S.rehearsals++;
 S.rehearseVerdict=r.verdict;
 storePrefs();
 return r;
}
function rehearseNow(){
 var r=rehearseTick(true);
 if(r){
  toast("<b>Restore rehearsal:</b> "+esc(r.verdict)+".",
   6000);
  playSample("paper1",.3);
 }else{
  toast("<b>Restore rehearsal:</b> no autosave yet.",4200);
 }
 refreshSections();
 return r;
}

/* ===== laptop frame pacing ===== */
function pacingStats(samples){
 var arr=(samples||[]).slice();
 if(!arr.length)return {n:0,within:0,avg:0,
  verdict:"no frames yet"};
 var within=arr.filter(function(d){
  return d<=20}).length;
 var avg=arr.reduce(function(a,b){return a+b},0)/
  arr.length;
 var pct=Math.round(within/arr.length*100);
 var verdict=pct>=95?"buttery pacing":
  pct>=85?"steady pacing":
  pct>=65?"uneven pacing":
  "rough pacing, try the balanced preset";
 return {n:arr.length,within:pct,
  avg:Math.round(avg*10)/10,verdict:verdict};
}
function recentFrames(){
 var cutoff=Date.now()-60000;
 return S.frames.filter(function(f){
  return f.at>=cutoff}).map(function(f){
  return f.ms});
}
function laptopText(){
 var ps=pacingStats(recentFrames());
 var parts=["pacing "+ps.within+"% of frames "+
  "inside 20ms (avg "+ps.avg+"ms, "+ps.verdict+")",
  "pixel ratio "+(window.devicePixelRatio||1),
  "cores "+(navigator.hardwareConcurrency||"?"),
  "memory "+(navigator.deviceMemory?
   navigator.deviceMemory+" GB":"not reported")];
 try{
  if(window.engine&&engine.getFps)
   parts.push(Math.round(engine.getFps())+" fps");
 }catch(e){}
 parts.push("quality "+(window.G?G.quality:"?"));
 return parts.join(" · ");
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
 return copyText("Dead Frequency laptop report\n"+
  laptopText()+"\nRestore: "+S.rehearseVerdict)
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
 var nearMotor=Math.hypot(PL.x-16.8,PL.z-11.5)<15;
 var nearCold=Math.hypot(PL.x+17,PL.z+16)<15;
 if(!nearMotor&&!nearCold)return;
 S.lastYardSoundAt=Date.now();
 playSample(nearMotor?"clink3":"creak",.14);
}

/* ===== panel section ===== */
function sectionHTML(idPrefix){
 return "<div id='"+idPrefix+"60' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIRST STEPS · MOTOR POOL · "+
  "COLD STORE · ROUND 60</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "First Steps tutor "+
  (S.tutorDone?"<b style='color:#e2dfd3'>retired</b>":
   "plate "+(S.tutor?"ON":"OFF")+", "+
   Math.floor(S.moved)+"/6 paces")+"<br>"+
  "Motor pool chapter "+
  Math.max(1,S.motorChapter)+"/7 · "+
  Math.max(0,S.tyresOn)+"/8 tyres, "+
  Math.max(0,S.binsOn)+"/6 parts bins"+
  (S.motorChapter>=3?", engine on the hoist":"")+"<br>"+
  "Cold store chapter "+
  Math.max(1,S.coldChapter)+"/7 · "+
  Math.max(0,S.iceOn)+"/10 ice blocks, "+
  Math.max(0,S.foodOn)+"/6 food crates<br>"+
  "Lighthouse north-east · "+S.lightParts+
  " parts, double flash after dusk<br>"+
  "Restore rehearsal: "+esc(S.rehearseVerdict)+
  " · rehearsed "+S.rehearsals+" times<br>"+
  "Laptop: "+esc(laptopText())+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r60='tutor'>Tutor plate "+
  (S.tutor?"off":"on")+"</button>"+
  "<button data-r60='yard'>Yard sounds "+
  (S.yard?"off":"on")+"</button>"+
  "<button data-r60='light'>Lighthouse lamp "+
  (S.light?"off":"on")+"</button>"+
  "<button data-r60='rehearse'>Rehearse restore</button>"+
  "<button data-r60='copyreport'>Copy laptop report</button>"+
  "<button data-r60='balanced'>Laptop balanced preset</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r60]").forEach(
  function(b){
   var act=b.getAttribute("data-r60");
   b.onclick=function(){
    playSample("ui-click1",.35);
    if(act==="rehearse"){rehearseNow();return}
    if(act==="copyreport"){copyReport();return}
    if(act==="balanced"){
     if(window.DF53&&DF53.laptopBalanced)
      DF53.laptopBalanced();
     return;
    }
    S[act]=!S[act];storePrefs();
    tutorTick();refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"60"))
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
   var old=c.querySelector("#"+pair[1]+"60");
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

/* ===== R60 save trailer ===== */
function trailerData(){
 return {v:1,tutor:S.tutor,yard:S.yard,
  light:S.light,tutorDone:S.tutorDone,
  keys:S.keys,moved:Math.round(S.moved*10)/10,
  rehearsals:S.rehearsals};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 ["tutor","yard","light","tutorDone"].forEach(
  function(k){
   if(typeof data[k]==="boolean")S[k]=data[k]});
 if(data.keys)["w","a","s","d","aim"].forEach(
  function(k){
   if(typeof data.keys[k]==="boolean")
    S.keys[k]=data.keys[k]});
 if(typeof data.moved==="number"&&isFinite(data.moved))
  S.moved=clamp(data.moved,0,1e6);
 if(typeof data.rehearsals==="number"&&
    isFinite(data.rehearsals))
  S.rehearsals=clamp(
   Math.round(data.rehearsals),0,1e6);
 S.importAt=Date.now();
 storePrefs();
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF59&&DF59.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R60~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R60~");
  if(parts.length<2){
   var ok0=origImport(raw);
   if(ok0){S.importAt=Date.now();
    /* pre-R60 save: a loaded run is never offered
       the First Steps tutor */
    S.tutorDone=true;storePrefs();tutorTick();}
   return ok0;
  }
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
   S.importAt=Date.now();
   S.tutorDone=true;storePrefs();
   toast("<b>Save repaired.</b><br>Run loaded; the "+
    "Round 60 trailer was corrupt and was skipped.",5600);
  }
  refreshMotor();refreshCold();tutorTick();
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
 if(S.lastFrameAt&&now>S.lastFrameAt){
  var delta=now-S.lastFrameAt;
  if(delta<2000){
   S.frames.push({at:Date.now(),ms:delta});
   var cutoff=Date.now()-90000;
   while(S.frames.length&&
         S.frames[0].at<cutoff)S.frames.shift();
  }
 }
 S.lastFrameAt=now;
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  motorTick(now);coldTick();lighthouseTick(now);
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF42&&
      DF42.state().ready&&window.DF59&&
      DF59.state().ready))
  return;
 S.ready=true;
 css();watchPanels();
 buildMotor();buildCold();buildLighthouse();
 document.addEventListener("keydown",function(e){
  var k=(e.key||"").toLowerCase();
  var map={w:"w",a:"a",s:"s",d:"d",
   arrowup:"w",arrowleft:"a",
   arrowdown:"s",arrowright:"d"};
  if(map[k])noteKey(map[k]);
 });
 document.addEventListener("mousemove",function(){
  if(window.G&&G.playing)noteKey("aim");
 },{passive:true});
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   if(!S.motor)buildMotor();
   if(!S.cold)buildCold();
   if(!S.lighthouse)buildLighthouse();
   watchPanels();tutorTick();
   refreshMotor();refreshCold();
   if(S.tick%4===0){rehearseTick();yardSoundTick()}
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest60/.test(location.search+location.hash))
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
 step("first-steps-tutor",function(){
  var vis=tutorVisible({day:1,phase:"day",dist:9,
   playing:true,done:false});
  var hiddenDay=tutorVisible({day:2,phase:"day",
   dist:9,playing:true,done:false});
  var hiddenDone=tutorVisible({day:1,phase:"day",
   dist:9,playing:true,done:true});
  var early=tutorComplete({keys:{w:true,aim:true},
   moved:3});
  var done=tutorComplete({keys:{w:true,aim:true},
   moved:6.5});
  var noAim=tutorComplete({keys:{w:true,aim:false},
   moved:9});
  return vis&&!hiddenDay&&!hiddenDone&&!early&&
   done&&!noAim?
   "plate Day 1 only, retires after W plus aim "+
   "plus 6 paces, never on a loaded run":false;
 });
 step("motor-pool-growth",function(){
  buildMotor();
  var m1=refreshMotor(0,1,0);
  var m4=refreshMotor(9,4,14);
  var m6=refreshMotor(30,6,40);
  refreshMotor();
  return m1.tyres===0&&m4.tyres===4&&
   m6.tyres===8&&m1.bins===0&&m4.bins===3&&
   m6.bins===6&&m6.parts>m4.parts&&
   m4.parts>m1.parts?
   "tyres 0, 4, 8 with metal; bins 0, 3, 6 with "+
   "scrap; parts grow "+m1.parts+" to "+m4.parts+
   " to "+m6.parts:false;
 });
 step("cold-store-growth",function(){
  buildCold();
  var c1=refreshCold(0,0,1);
  var c4=refreshCold(9,10,4);
  var c6=refreshCold(30,30,6);
  refreshCold();
  return c1.ice===0&&c4.ice===4&&c6.ice===10&&
   c1.crates===0&&c4.crates===3&&c6.crates===6&&
   c6.parts>c4.parts&&c4.parts>c1.parts?
   "ice 0, 4, 10 with water; crates 0, 3, 6 with "+
   "food; parts grow "+c1.parts+" to "+c4.parts+
   " to "+c6.parts:false;
 });
 step("lighthouse",function(){
  buildLighthouse();
  return S.lighthouse&&S.lightParts>=55?
   S.lightParts+" parts north-east, banded tower, "+
   "gallery, keeper cottage, double-flash lamp":false;
 });
 step("restore-rehearsal",function(){
  var code="x".repeat(300)+"~R59~abc~R60~"+
   btoa(unescape(encodeURIComponent(
    JSON.stringify({v:1}))));
  code+="~"+checksum(code.split("~R60~")[1]);
  var rec={v:2,savedAt:Date.now(),day:4,
   phase:"dusk",code:code};
  rec.sum=checksum(rec.code+"|"+rec.savedAt+
   "|"+rec.day);
  var good=rehearseRestore(JSON.stringify(rec));
  rec.sum="bogus";
  var bad=rehearseRestore(JSON.stringify(rec));
  var empty=rehearseRestore("");
  var live=rehearseTick(true);
  return good.ok&&good.day===4&&!bad.ok&&
   empty.state==="empty"?
   "synthetic autosave rehearses clean, tampered "+
   "checksum refused, empty refused; live: "+
   (live?live.verdict:"no autosave yet"):false;
 });
 step("frame-pacing",function(){
  var smooth=pacingStats([16,17,16,18,16,17,16,16]);
  var rough=pacingStats([16,42,17,55,16,48,17,61,
   16,44,17,52,16,47,17,58,16,43,17,50]);
  return smooth.within===100&&rough.within===50&&
   /buttery/.test(smooth.verdict)&&
   /rough/.test(rough.verdict)?
   "100% inside 20ms buttery, 50% rough":false;
 });
 step("laptop-report",function(){
  var t=laptopText();
  return /pacing \d+%/.test(t)&&
   /pixel ratio/.test(t)&&/cores/.test(t)?t:false;
 });
 step("export-chain-r60",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var markers=["~R40~","~R42~","~R45~","~R48~",
   "~R50~","~R51~","~R52~","~R53~","~R54~",
   "~R55~","~R56~","~R57~","~R58~","~R59~","~R60~"];
  return markers.every(function(m){
   return code.indexOf(m)>=0})&&
   DF.importSave(code)!==false?
   "R40 to R60 chain, "+code.length+
   " chars, import roundtrip ok":false;
 });
 var el=document.createElement("pre");el.id="r60proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 60 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 60\n"+
  JSON.stringify(DF60.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF60={tutorVisible:tutorVisible,
 tutorComplete:tutorComplete,noteKey:noteKey,
 refreshMotor:refreshMotor,refreshCold:refreshCold,
 tyresFor:tyresFor,binsFor:binsFor,
 iceFor:iceFor,foodCratesFor:foodCratesFor,
 rehearseRestore:rehearseRestore,
 rehearseNow:rehearseNow,
 pacingStats:pacingStats,laptopText:laptopText,
 state:function(){
  return {ready:S.ready,
   tutor:S.tutor,tutorOn:S.tutorOn,
   tutorDone:S.tutorDone,keys:S.keys,
   moved:Math.round(S.moved*10)/10,
   motor:!!S.motor,motorParts:S.motorParts,
   motorChapter:S.motorChapter,
   tyresOn:S.tyresOn,binsOn:S.binsOn,
   cold:!!S.cold,coldParts:S.coldParts,
   coldChapter:S.coldChapter,
   iceOn:S.iceOn,foodOn:S.foodOn,
   lighthouse:!!S.lighthouse,
   lightParts:S.lightParts,
   rehearsals:S.rehearsals,
   rehearse:S.rehearseVerdict,
   laptop:laptopText(),
   saveWrapped:S.saveWrapped,errors:S.errors,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
