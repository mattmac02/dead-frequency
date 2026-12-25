/* Dead Frequency round layers chunk 10/15 (extracted R109, deferred; order preserved). */
/* Round 81 wiring: panel section, R81 save trailer, proof. */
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
 try{return window.DF81A?DF81A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF81B?DF81B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R81 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~",
 "~R74~","~R75~","~R76~","~R77~","~R78~","~R79~",
 "~R80~","~R81~"];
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
 var tail=code.split("~R81~");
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
 return "<div id='"+idPrefix+"81' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>STORM CHECKPOINT · COOPERAGE "+
  "· PLANETARIUM · ROUND 81</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Storm whisper "+(a.storm?"ON":"OFF")+
  " · "+esc(a.stormText||"quiet")+"<br>"+
  "Storm checkpoint "+(a.checkpoint?"ON":"OFF")+
  " · "+(a.checkpointSaves||0)+" saved"+
  (a.checkpointPending?", one pending":"")+"<br>"+
  "Laptop input · "+
  esc(a.lastInputText||"not run yet")+
  " ("+(a.inputChecks||0)+" checks)<br>"+
  "Cooperage chapter "+
  Math.max(1,b.yardChapter||1)+"/7 · "+
  Math.max(0,b.casksOn||0)+
  "/8 finished casks stacked (fuel)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Derelict planetarium north-west horizon · "+
  (b.domeParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, roof pod at chapter 3, bonnet spare "+
  "at 6, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Heat whisper "+(a.heat?"ON":"OFF")+
  " while placing near storage, beds or garden<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r81='storm'>Storm whisper "+
  (a.storm?"off":"on")+"</button>"+
  "<button data-r81='checkpoint'>Storm checkpoint "+
  (a.checkpoint?"off":"on")+"</button>"+
  "<button data-r81='runInput'>Check laptop input</button>"+
  "<button data-r81='sounds'>Cooperage sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r81='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r81='heat'>Heat whisper "+
  (a.heat?"off":"on")+"</button>"+
  "<button data-r81='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r81='copyreport'>Copy round 81 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r81]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r81");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="runInput"){
     if(window.DF81A)DF81A.runInput();
     return;
    }
    if(act==="copyreport"){
     if(window.DF81A)DF81A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF81A)DF81A.setPrefs(next);
    if(window.DF81B)DF81B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"81"))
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
   var old=c.querySelector("#"+pair[1]+"81");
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

/* ===== R81 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,storm:!!a.storm,
  checkpoint:!!a.checkpoint,input:!!a.input,
  sounds:!!a.sounds,beacon:!!a.beacon,
  heat:!!a.heat,kitOn:!!a.kitOn,
  stormShows:a.stormShows||0,
  checkpointSaves:a.checkpointSaves||0,
  inputChecks:a.inputChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF81A)DF81A.setPrefs(data);
 if(window.DF81B)DF81B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF80&&DF80.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R81~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R81~");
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
     "Round 81 trailer was corrupt and was skipped.",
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
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF80&&
      DF80.state().ready&&window.DF81A&&window.DF81B&&
      DF81B.state().ready))
  return;
 S.ready=true;
 if(window.DF81A)DF81A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF81A)DF81A.tick();
  }catch(e){S.errors++}
 },400);
 if(/proof=playtest81/.test(location.search+location.hash))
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
 step("storm-whisper",function(){
  var calm=DF81A.stormReadout(.5,"day",false,false);
  var wet=DF81A.stormReadout(.7,"day",false,false);
  var front=DF81A.stormReadout(.82,"day",false,true);
  var severe=DF81A.stormReadout(.95,"night",true,false);
  return !calm.show&&!wet.show&&front.show&&
   !front.severe&&severe.show&&severe.severe&&
   /checkpoint pending/.test(front.text)&&
   /checkpoint saved/.test(severe.text)?
   front.text+" | "+severe.text+
   "; silent below storm strength":false;
 });
 step("storm-checkpoint",function(){
  var due=DF81A.checkpointDecision(.85,true,true,
   false,false);
  var busy=DF81A.checkpointDecision(.85,true,true,
   false,true);
  var suspended=DF81A.checkpointDecision(.85,true,
   true,true,false);
  var again=DF81A.checkpointDecision(.85,false,true,
   false,false);
  var calm=DF81A.checkpointDecision(.5,false,true,
   false,false);
  return due.save&&!busy.save&&busy.postpone&&
   !suspended.save&&suspended.postpone&&
   !again.save&&calm.rearm?
   "saves once per storm, postpones while busy or "+
   "suspended, rearms in calm weather":false;
 });
 step("laptop-input",function(){
  var mouse=DF81A.inputReadout(true,true,0);
  var hybrid=DF81A.inputReadout(true,true,10);
  var touch=DF81A.inputReadout(false,false,10);
  var none=DF81A.inputReadout(false,false,0);
  return /cursor aim ready/.test(mouse.verdict)&&
   /touchscreen also/.test(hybrid.text)&&
   /touch controls/.test(touch.verdict)&&
   /not reported/.test(none.verdict)?
   mouse.text+" | "+touch.text:false;
 });
 step("cooperage",function(){
  var f1=DF81B.refreshYard(0,1);
  var f3=DF81B.refreshYard(40,3);
  var f5=DF81B.refreshYard(110,5);
  DF81B.refreshYard();
  return f1.casks===0&&f3.casks===5&&
   f5.casks===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   "casks 0, 5, 8 with fuel; canopy and hoop press, "+
   "lit sign, cask rack, gantry and beacon by "+
   "chapter; parts "+f1.parts+" to "+f3.parts+
   " to "+f5.parts:false;
 });
 step("planetarium",function(){
  var b=DF81B.state();
  return b.dome&&b.domeParts>=80?
   b.domeParts+" parts north-west horizon, faceted "+
   "dome, open slit, telescope, portico, beacon":false;
 });
 step("truck-kit",function(){
  var t1=DF81B.refreshKit(1);
  var t3=DF81B.refreshKit(3);
  var t6=DF81B.refreshKit(6);
  DF81B.refreshKit();
  var b=DF81B.state();
  return b.kit&&b.kitParts>=24&&
   !t1.pod&&t3.pod&&!t3.spare&&t6.spare&&
   t6.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; roof pod and "+
   "awning at chapter 3, bonnet spare and recovery "+
   "tracks at 6":false;
 });
 step("heat-clearance",function(){
  var structs=[{type:"storage",x:2,z:0},
   {type:"generator",x:9,z:0},
   {type:"bed",x:0,z:8}];
  var close=DF81B.heatReadout(0,0,"barrel",structs);
  var warm=DF81B.heatReadout(5.4,0,"storage",structs);
  var far=DF81B.heatReadout(20,20,"barrel",structs);
  var wall=DF81B.heatReadout(0,0,"wall",structs);
  return close.band==="too-close"&&close.dist===2&&
   warm.band==="warm"&&warm.dist===3.6&&
   far===null&&wall===null?
   close.text+" | "+warm.text+
   "; silent past 4.2m and for cold builds":false;
 });
 step("export-chain-r81",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R81 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r81proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 81 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 81\n"+
  JSON.stringify(DF81.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF81={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   storm:a.storm,stormText:a.stormText,
   stormShows:a.stormShows,
   checkpoint:a.checkpoint,
   checkpointSaves:a.checkpointSaves,
   checkpointPending:a.checkpointPending,
   inputChecks:a.inputChecks,
   lastInputText:a.lastInputText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,casksOn:b.casksOn,
   yardCulled:b.yardCulled,
   dome:b.dome,domeParts:b.domeParts,
   domeCulled:b.domeCulled,
   kit:b.kit,kitParts:b.kitParts,
   kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 82: first-light whisper, dawn checkpoint autosave,
   laptop display verdict. Publishes DF82A. */
(function(){
"use strict";
var S={ready:false,errors:0,firstLight:true,
 checkpoint:true,display:true,sounds:true,beacon:true,
 noise:true,kitOn:true,shows:0,checkpointSaves:0,
 displayChecks:0,lastDisplay:null,wasNight:false,
 pendingAt:0,savedThisDawn:false,lastHTML:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r82")||"null");
 if(p){["firstLight","checkpoint","display","sounds",
  "beacon","noise","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["shows","checkpointSaves","displayChecks"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}
}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r82",JSON.stringify({
  firstLight:S.firstLight,checkpoint:S.checkpoint,
  display:S.display,sounds:S.sounds,beacon:S.beacon,
  noise:S.noise,kitOn:S.kitOn,shows:S.shows,
  checkpointSaves:S.checkpointSaves,
  displayChecks:S.displayChecks}))}catch(e){}}
function firstLightReadout(phase,hpFrac,food,saved,pending){
 if(phase!=="day")return {show:false,text:""};
 var hp=Number(hpFrac),f=Number(food)||0;
 var hurt=isFinite(hp)&&hp<.5, hungry=f<6;
 if(!hurt&&!hungry)return {show:false,text:""};
 var need=hurt&&hungry?"patch up and eat before looting":
  hurt?"patch up before heading out":
  "eat before heading out, stores are thin";
 var tail=saved?"dawn checkpoint saved":
  pending?"dawn checkpoint pending":need;
 return {show:true,hurt:hurt,hungry:hungry,
  text:"first light · "+tail};}
function dawnDecision(wasNight,phase,playing,suspended,busy){
 if(!(wasNight&&phase==="day"))
  return {save:false,reason:"no dawn crossing"};
 if(!playing)return {save:false,postpone:true,
  reason:"not in a run"};
 if(suspended)return {save:false,postpone:true,
  reason:"autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"sheet or modal open"};
 return {save:true,reason:"dawn checkpoint due"};}
function displayReadout(w,h,dpr){
 w=Math.max(0,Math.round(Number(w)||0));
 h=Math.max(0,Math.round(Number(h)||0));
 var d=Number(dpr)||1, px=w*h*d*d;
 var verdict,detail;
 if(w>=1600&&h>=900){verdict="roomy laptop display";
  detail="full HUD and wide view fit comfortably";}
 else if(w>=1280&&h>=720){verdict="standard laptop display";
  detail="HUD fits, keep quality balanced";}
 else if(w>0){verdict="compact display";
  detail="smaller window, HUD stays readable, "+
   "consider fullscreen";}
 else{verdict="display not reported";
  detail="window size unavailable";}
 return {ok:w>0,width:w,height:h,dpr:d,
  megapixels:Math.round(px/1e5)/10,verdict:verdict,
  text:"laptop display · "+w+"x"+h+" @"+d+"x · "+
   verdict+" · "+detail};}
function runDisplay(){S.displayChecks++;storePrefs();
 var r=displayReadout(window.innerWidth,
  window.innerHeight,window.devicePixelRatio);
 S.lastDisplay=r;playSample("ui-switch7",.3);
 if(window.toast)toast("<b>Laptop display.</b><br>"+
  esc(r.text.split(" · ").slice(1).join(" · "))+".",6800);
 refreshSections();return r;}
function css(){var st=document.createElement("style");
 st.textContent=
 "#r82dawn{position:fixed;left:50%;"+
 "top:min(618px,calc(100vh - 196px));"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .35s;white-space:nowrap;"+
 "background:rgba(20,22,20,.86);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r82dawn b{color:#e8b07a}"+
 "@media (max-width:760px){#r82dawn{"+
 "top:min(604px,calc(100vh - 210px));"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);}
function dawnEl(){var el=document.getElementById("r82dawn");
 if(!el){el=document.createElement("div");el.id="r82dawn";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);}return el;}
function tick(){
 var playing=!!(window.G&&G.playing);
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var phase=window.G?G.phase:"",now=Date.now();
 if(phase==="night"){S.wasNight=true;
  S.savedThisDawn=false;}
 var d=dawnDecision(S.wasNight,phase,playing,false,busy);
 if(d.save&&S.checkpoint&&!S.pendingAt&&
    !S.savedThisDawn)S.pendingAt=now+5000;
 if(S.pendingAt&&now>=S.pendingAt){
  var suspended=false;
  try{suspended=!!(window.DF42&&
   DF42.state().suspended)}catch(e){}
  var d2=dawnDecision(true,"day",playing,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("dawn")!==false)}catch(e){}
   if(ok){S.checkpointSaves++;S.savedThisDawn=true;
    S.wasNight=false;S.pendingAt=0;
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+4000;
  else S.pendingAt=0;}
 var hp=1,food=99;
 try{if(window.PL&&PL.maxHp)hp=PL.hp/PL.maxHp}catch(e){}
 try{food=window.G&&G.res?Number(G.res.food)||0:99}catch(e){}
 var r=firstLightReadout(phase,hp,food,
  S.savedThisDawn,!!S.pendingAt);
 var on=S.firstLight&&playing&&r.show&&!busy;
 var el=dawnEl();
 if(on&&el.style.opacity!==".94"){S.shows++;storePrefs();}
 if(!on){el.style.opacity="0";return}
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastHTML){el.innerHTML=html;S.lastHTML=html;}
 el.style.opacity=".94";}
function copyReport(){
 var a=window.DF82A?DF82A.state():{};
 var b=window.DF82B?DF82B.state():{};
 var text="Dead Frequency round 82 report\n"+
  "First-light whisper: "+(a.dawnText||"quiet")+
  " ("+(a.shows||0)+" shows)\n"+
  "Dawn checkpoints saved: "+(a.checkpointSaves||0)+"\n"+
  "Laptop display: "+(a.lastDisplayText||"not run yet")+
  " ("+(a.displayChecks||0)+" checks)\n"+
  "Ration bakery chapter "+Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.loavesOn||0)+
  "/8 loaves on the shelf (food)\n"+
  "Lighthouse parts: "+(b.lightParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", side kitchen at chapter 3, rear ladder at 6\n"+
  "Noise whisper while placing generator or turret "+
  "near a bed\nLocal, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 82 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function refreshSections(){try{if(window.DF82&&
 DF82.refreshSections)DF82.refreshSections()}catch(e){}}
window.DF82A={firstLightReadout:firstLightReadout,
 dawnDecision:dawnDecision,displayReadout:displayReadout,
 runDisplay:runDisplay,copyReport:copyReport,css:css,
 tick:tick,
 setPrefs:function(p){if(!p)return;
  ["firstLight","checkpoint","display","sounds",
   "beacon","noise","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["shows","checkpointSaves","displayChecks"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.checkpoint)S.pendingAt=0;storePrefs();},
 state:function(){
  var hp=1,food=99;
  try{if(window.PL&&PL.maxHp)hp=PL.hp/PL.maxHp}catch(e){}
  try{food=window.G&&G.res?Number(G.res.food)||0:99}
  catch(e){}
  var r=firstLightReadout(window.G?G.phase:"",hp,food,
   S.savedThisDawn,!!S.pendingAt);
  return {firstLight:S.firstLight,
   checkpoint:S.checkpoint,display:S.display,
   sounds:S.sounds,beacon:S.beacon,noise:S.noise,
   kitOn:S.kitOn,dawnText:r.show?r.text:"quiet",
   shows:S.shows,checkpointSaves:S.checkpointSaves,
   checkpointPending:!!S.pendingAt,
   displayChecks:S.displayChecks,
   lastDisplayText:S.lastDisplay?S.lastDisplay.text:null,
   errors:S.errors};}};
})();
;
/* Round 82 continued: ration bakery, lighthouse, truck
   kitchen kit, noise whisper, culling. Publishes DF82B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 noise:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,loaves:[],loavesOn:-1,
 signMat:null,ovenMat:null,yardCulled:false,
 light:null,lightParts:0,lampMat:null,lightCulled:false,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastNoiseHTML:"",lastSoundAt:0,lastLightAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r82")||"null");
 if(p)["sounds","beacon","noise","kitOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
function reducedMotion(){try{return window.matchMedia(
 "(prefers-reduced-motion: reduce)").matches}
 catch(e){return false}}
function mat(name,hex,emissive,alpha){
 var m=new BABYLON.StandardMaterial(name,scene);
 m.diffuseColor=BABYLON.Color3.FromHexString(hex);
 m.specularColor=new BABYLON.Color3(.08,.08,.08);
 if(emissive)m.emissiveColor=
  BABYLON.Color3.FromHexString(emissive);
 if(alpha!=null){m.alpha=alpha;m.backFaceCulling=false}
 return m;}
function bx(parent,x,y,z,w,h,d,m,ry,rz){
 var b=BABYLON.MeshBuilder.CreateBox("r82bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r82cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r82tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g){g.getChildMeshes().forEach(function(m){
 m.isPickable=false;
 try{m.computeWorldMatrix(true);
  m.refreshBoundingInfo()}catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function loaf(parent,x,y,z,crust,cream,ry){
 var n=stageNode(parent,"r82loaf");
 n.position.set(x,y,z);n.rotation.y=ry||0;
 bx(n,0,.14,0,.62,.28,.34,crust);
 bx(n,0,.3,0,.5,.08,.26,cream);
 [-.16,0,.16].forEach(function(dx){
  bx(n,dx,.35,0,.07,.03,.2,crust);});
 return n;}
function loavesFor(food){var n=Number(food)||0;
 return n>=90?8:n>=64?7:n>=44?6:n>=30?5:
  n>=19?4:n>=11?3:n>=6?2:n>=3?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r82yard",scene);
 var wood=mat("r82y_wood","#7a5c3a"),
  darkWood=mat("r82y_dwood","#54402a"),
  steel=mat("r82y_steel","#454e4a"),
  iron=mat("r82y_iron","#2e3436"),
  olive=mat("r82y_olive","#596348"),
  cream=mat("r82y_cream","#ddd6c2"),
  amber=mat("r82y_amber","#d58b45"),
  canvas=mat("r82y_canvas","#8a7f63"),
  brick=mat("r82y_brick","#7c4a3a"),
  slate=mat("r82y_slate","#3d5a63"),
  crust=mat("r82y_crust","#a9743c");
 bx(g,0,.07,0,16,.14,10.5,mat("r82y_gravel","#5c5a52"));
 /* ch1: brick oven house, counter, flour sacks */
 bx(g,-3.6,1.6,-3.2,7.2,3.2,.35,brick);
 bx(g,-7.1,1.6,-1.2,.35,3.2,4.3,brick);
 bx(g,-.1,1.6,-1.2,.35,3.2,4.3,brick);
 var roof=bx(g,-3.6,3.45,-2,8,.16,4.9,slate);
 roof.rotation.x=.09;
 cy(g,-5.6,4.3,-3,.55,1.9,brick,10);
 cy(g,-5.6,5.3,-3,.72,.18,iron,10);
 bx(g,-3.6,1.05,-1.15,2.6,2.1,.5,iron);
 S.ovenMat=mat("r82y_oven","#3a2a1c","#000000");
 bx(g,-3.6,.95,-.86,1.7,1.15,.08,S.ovenMat);
 bx(g,-3.6,1.72,-.86,1.9,.16,.08,amber);
 bx(g,-3.6,2.6,-3,3.4,.7,.06,cream);
 bx(g,-3.6,2.6,-2.96,2,.34,.04,amber);
 bx(g,1.8,.55,.6,4.6,1.1,1.2,wood);
 bx(g,1.8,1.16,.6,4.9,.12,1.45,darkWood);
 for(var si=0;si<4;si++){
  bx(g,5.9,.42,-2.6+si*.95,.85,.84,.8,
   si%2?canvas:cream,si*.2);
  bx(g,5.9,.9,-2.6+si*.95,.6,.14,.55,amber,si*.2);}
 bx(g,-6.2,.5,1.6,1.7,1,1.1,steel);
 for(var ti=0;ti<3;ti++)
  cy(g,-6.7+ti*.5,1.18,1.6,.4,.36,cream,10);
 S.loaves=[];
 for(var li=0;li<8;li++)
  S.loaves.push(loaf(g,.15+li*.47,1.22,.6,
   crust,cream,li*.12));
 /* ch2: awning, proofing racks, water butt */
 var st2=stageNode(g,"r82yard_ch2");
 [[-.6,2.2],[4.2,2.2],[-.6,-.4],[4.2,-.4]]
  .forEach(function(p){
   bx(st2,p[0],1.8,p[1],.16,3.6,.16,darkWood)});
 for(var ai=0;ai<5;ai++){
  var strip=bx(st2,-.1+ai*1.15,3.72,.9,
   1.15,.08,3.1,ai%2?cream:olive);
  strip.rotation.x=.13;}
 for(var ri=0;ri<5;ri++)
  bx(st2,-6.3,.5+ri*.42,-.4,2.2,.09,.9,
   ri%2?wood:darkWood);
 bx(st2,-7.3,1.1,-.4,.14,2.2,.14,darkWood);
 bx(st2,-5.3,1.1,-.4,.14,2.2,.14,darkWood);
 cy(st2,6.6,.85,1.8,1.15,1.7,wood,12,.98);
 [.35,.9,1.45].forEach(function(y){
  var hoop=tor(st2,6.6,y,1.8,1.16,.05,iron);
  hoop.rotation.x=Math.PI/2;});
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, ration board */
 var st3=stageNode(g,"r82yard_ch3");
 bx(st3,7.4,2.5,4.2,.16,5,.16,darkWood);
 S.signMat=mat("r82y_sign","#f2d49a","#000000");
 bx(st3,7.4,4.55,4.2,2.7,1.05,.1,S.signMat);
 bx(st3,7.4,4.55,4.28,1.8,.55,.04,slate);
 bx(st3,7.4,5.16,4.2,2.9,.12,.2,iron);
 [[-7.4,4.3],[7.4,-4.3]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,-6.8,1.15,3.6,1.5,2.3,.1,slate,-.4);
 bx(st3,-6.8,1.9,3.68,1.05,.34,.04,cream,-.4);
 for(var bi=0;bi<4;bi++)
  bx(st3,-6.8,1.45-bi*.34,3.68,.8,.1,.04,cream,-.4);
 segment(st3,[7.4,4.9,4.2],[-7.4,3.9,4.3],.03,iron);
 for(var gi=0;gi<7;gi++)
  bx(st3,5.6-gi*2.05,4.62-gi*.14,4.26,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: grain silo, millstone, cart */
 var st4=stageNode(g,"r82yard_ch4");
 cy(st4,6.4,2.2,-3.4,2,4.4,steel,14);
 cy(st4,6.4,4.75,-3.4,.4,.75,slate,14,2.05);
 [.8,2.2,3.6].forEach(function(y){
  var band=tor(st4,6.4,y,-3.4,2.02,.05,iron);
  band.rotation.x=Math.PI/2;});
 bx(st4,6.4,.5,-2.3,.5,1,.3,iron);
 var stone=cy(st4,-1.6,.55,3.4,1.5,.5,canvas,16);
 cy(st4,-1.6,.86,3.4,.34,.14,iron,10);
 bx(st4,2.6,.75,3.6,2.6,.16,1.4,wood,.25);
 [[1.7,3.15],[3.5,4.05]].forEach(function(p){
  var wheel=tor(st4,p[0],.55,p[1],1.05,.11,darkWood);
  wheel.rotation.y=.25;});
 for(var ci=0;ci<3;ci++)
  bx(st4,2.1+ci*.55,1.05,3.6,.5,.5,.7,
   ci%2?cream:canvas,.25);
 segment(st4,[1.4,.8,3.3],[.1,.35,2.6],.07,darkWood);
 S.yardStages[4]=st4;
 /* ch5: second oven, steam vent, bunting beacon */
 var st5=stageNode(g,"r82yard_ch5");
 bx(st5,-.2,1.15,-3.1,2.4,2.3,1.1,brick);
 bx(st5,-.2,1.0,-2.5,1.4,1.1,.08,S.ovenMat);
 cy(st5,-.2,3,-3.1,.42,1.5,steel,12);
 cy(st5,-.2,3.82,-3.1,.58,.18,iron,12);
 bx(st5,-7.4,3.1,-4.4,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r82y_beacon","#e8a08a","#000000");
 bx(st5,-7.4,6.55,-4.4,.55,.7,.55,S.beaconMat);
 bx(st5,-7.4,7,-4.4,.72,.14,.72,iron);
 bx(st5,4.6,.55,-.9,2.4,1.1,1.1,wood);
 bx(st5,4.6,1.3,-.9,1.8,.4,.9,canvas);
 S.yardStages[5]=st5;
 g.position.set(-42,0,-30);g.rotation.y=.35;
 finish(g);S.yard=g;refreshYard();}
function refreshYard(forceFood,forceChapter){
 if(!S.yard)return {parts:0,loaves:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var loaves=loavesFor(food);
 S.loaves.forEach(function(t,i){t.setEnabled(i<loaves)});
 S.yardChapter=chapter;S.loavesOn=loaves;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,loaves:loaves,chapter:chapter};}
function buildLight(){
 if(S.light||!window.scene)return;
 var g=new BABYLON.TransformNode("r82light",scene);
 var stone=mat("r82l_stone","#8b8d84"),
  cream=mat("r82l_cream","#ddd6c2"),
  rust=mat("r82l_rust","#9a4a32"),
  iron=mat("r82l_iron","#2e3436"),
  slate=mat("r82l_slate","#3d5a63"),
  olive=mat("r82l_olive","#596348"),
  amber=mat("r82l_amber","#d58b45"),
  rock=mat("r82l_rock","#4c4f4a");
 for(var ri=0;ri<10;ri++){
  var a=ri/10*Math.PI*2;
  bx(g,Math.cos(a)*9,.6,Math.sin(a)*9,
   3.4,1.6,2.6,rock,a,ri%3*.06);}
 cy(g,0,.8,0,13,1.6,stone,18,11);
 for(var bi=0;bi<6;bi++)
  cy(g,0,3.4+bi*4.6,0,6.4-bi*.55,4.6,
   bi%2?cream:rust,18,5.85-bi*.55);
 cy(g,0,31.2,0,4.6,.7,iron,18);
 for(var pi=0;pi<10;pi++){
  var pa=pi/10*Math.PI*2;
  bx(g,Math.cos(pa)*2.15,32.1,Math.sin(pa)*2.15,
   .1,1.2,.1,iron,pa);}
 var rail=tor(g,0,32.65,0,4.35,.06,iron);
 rail.rotation.x=Math.PI/2;
 S.lampMat=mat("r82l_lamp","#f2d49a","#000000");
 cy(g,0,33.6,0,2.6,2.2,S.lampMat,12);
 cy(g,0,35.3,0,.3,1.4,slate,12,2.9);
 cy(g,0,36.3,0,.16,1.1,iron,8);
 bx(g,0,36.95,0,.5,.5,.5,amber);
 bx(g,0,2.2,3.05,1.3,2.6,.18,iron);
 bx(g,0,2.2,3.16,.9,2.1,.06,olive);
 for(var wi=0;wi<5;wi++)
  bx(g,0,6+wi*5.2,2.95-wi*.26,.7,1.1,.1,
   wi%2?amber:slate);
 bx(g,6.4,1.7,2.4,5.4,3.4,4.2,cream,.3);
 var kroof=bx(g,6.4,3.65,2.4,6,.18,4.8,rust,.3);
 kroof.rotation.x=.1;
 bx(g,6.4,1.5,4.55,1.1,2.2,.12,iron,.3);
 bx(g,-6.2,1.1,-2.8,3.6,2.2,2.6,olive,-.4);
 bx(g,-6.2,2.35,-2.8,4,.16,3,slate,-.4);
 segment(g,[0,34.4,0],[26,1,10],.05,iron);
 segment(g,[0,34.4,0],[-24,1,14],.05,iron);
 g.position.set(172,0,-142);g.rotation.y=-.5;
 finish(g);S.light=g;
 S.lightParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r82kit",scene);
 g.parent=truck;
 var steel=mat("r82t_steel","#454e4a"),
  iron=mat("r82t_iron","#2e3436"),
  olive=mat("r82t_olive","#596348"),
  amber=mat("r82t_amber","#d58b45"),
  cream=mat("r82t_cream","#ddd6c2"),
  slate=mat("r82t_slate","#3d5a63");
 /* ch3: side kitchen box, stove, kettle, fold table */
 var st3=stageNode(g,"r82kit_ch3");
 bx(st3,-1.12,1.05,-.9,.22,.95,1.9,slate);
 bx(st3,-1.26,1.05,-.9,.06,.7,1.6,cream);
 bx(st3,-1.3,1.32,-1.35,.05,.22,.5,amber);
 bx(st3,-1.3,.82,-.45,.05,.22,.5,amber);
 bx(st3,-1.32,1.62,-1.3,.42,.1,.6,iron);
 cy(st3,-1.32,1.82,-1.3,.34,.3,steel,12,.26);
 bx(st3,-1.32,2.02,-1.3,.2,.08,.2,iron);
 segment(st3,[-1.2,1.55,-.35],[-1.75,1.05,-.35],
  .04,iron);
 bx(st3,-1.78,1.02,-.35,.06,.72,1.15,woodMat());
 function woodMat(){return olive}
 [-.85,.15].forEach(function(z){
  segment(st3,[-1.78,.7,z],[-1.95,.05,z],.04,iron);});
 bx(st3,-1.82,1.42,-.35,.3,.08,.4,cream);
 S.kitStages[3]=st3;
 /* ch6: rear ladder, water tank, jerry cans */
 var st6=stageNode(g,"r82kit_ch6");
 [-.42,.42].forEach(function(x){
  segment(st6,[x,.35,-2.62],[x,2.35,-2.62],.05,iron);});
 for(var ri=0;ri<6;ri++)
  segment(st6,[-.42,.62+ri*.32,-2.62],
   [.42,.62+ri*.32,-2.62],.04,steel);
 var tank=cy(st6,.72,1.85,-2.3,.62,1.5,slate,14);
 tank.rotation.x=Math.PI/2;
 [.62,.95].forEach(function(z){
  var strap=tor(st6,.72,1.85,-2.3-(z-.78),.64,.04,iron);});
 bx(st6,.72,1.45,-2.3,.5,.12,1.2,iron);
 [-.85,-.45].forEach(function(x,i){
  bx(st6,x,.78,-2.55,.34,.62,.2,i?amber:olive);
  bx(st6,x,1.16,-2.55,.2,.12,.12,iron);});
 bx(st6,0,.42,-2.68,1.5,.18,.1,amber);
 S.kitStages[6]=st6;
 finish(g);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,kitchen:false,ladder:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[3])S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  kitchen:chapter>=3,ladder:chapter>=6,chapter:chapter};}
var LOUD={generator:"generator",turret:"turret"};
function noiseReadout(x,z,type,structs){
 if(!LOUD[type])return null;
 var best=null,bestDist=Infinity;
 (Array.isArray(structs)?structs:[]).forEach(function(s){
  if(!s||s.dead||s.type!=="bed")return;
  var d=Math.hypot((Number(s.x)||0)-(Number(x)||0),
   (Number(s.z)||0)-(Number(z)||0));
  if(d<bestDist){bestDist=d;best=s}});
 if(!best||bestDist>6)return null;
 var dist=Math.round(bestDist*10)/10;
 return {band:bestDist<3?"too-close":"audible",dist:dist,
  text:"noise · "+LOUD[type]+" "+dist+
   "m from a bed, "+(bestDist<3?
   "nobody sleeps through that":
   "sleep will be rough here")};}
function noiseEl(){
 var el=document.getElementById("r82noise");
 if(!el){el=document.createElement("div");
  el.id="r82noise";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(656px,calc(100vh - 150px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function noiseTick(){
 var el=noiseEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.noise&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var structs=[];
 try{structs=window.DF?DF.structures:[]}catch(e){}
 var r=noiseReadout(ghost.x,ghost.z,ghost.type,structs);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.band==="too-close"?"#bc5146":"#d58b45")+
  "'>Noise</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastNoiseHTML){
  el.innerHTML=html;S.lastNoiseHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+42,PL.z+30);
  var cy2=dy>120;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.light){var dl=Math.hypot(PL.x-172,PL.z+142);
  var cl=dl>260;if(cl!==S.lightCulled){
   S.lightCulled=cl;S.light.setEnabled(!cl);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.95,.66,.3):
  new BABYLON.Color3(0,0,0);
 if(S.ovenMat)S.ovenMat.emissiveColor=
  dark?new BABYLON.Color3(.85,.38,.12):
  new BABYLON.Color3(.25,.1,.03);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.9,.4,.28):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/3200)%2===0?
  new BABYLON.Color3(.95,.78,.42):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+42,PL.z+30);
 if(d<16&&now-S.lastSoundAt>24000){
  S.lastSoundAt=now;
  playSample("fire",clamp(.32-d*.015,.05,.32));}
 var dl=Math.hypot(PL.x-172,PL.z+142);
 if(dl<55&&now-S.lastLightAt>28000){
  S.lastLightAt=now;
  playSample("waves",clamp(.4-dl*.005,.06,.4));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)noiseTick();}catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF81&&
      DF81.state().ready))return;
 S.ready=true;
 buildYard();buildLight();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.light)buildLight();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF82B={refreshYard:refreshYard,loavesFor:loavesFor,
 refreshKit:refreshKit,noiseReadout:noiseReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","noise","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,loavesOn:S.loavesOn,
  yardCulled:S.yardCulled,light:!!S.light,
  lightParts:S.lightParts,lightCulled:S.lightCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 82 wiring: panel section, R82 save trailer, proof. */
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
function aState(){try{return window.DF82A?DF82A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF82B?DF82B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~"];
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
 var finalOk=false,tail=code.split("~R82~");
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
 return "<div id='"+idPrefix+"82' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>FIRST LIGHT · RATION BAKERY "+
  "· LIGHTHOUSE · ROUND 82</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "First-light whisper "+(a.firstLight?"ON":"OFF")+
  " · "+esc(a.dawnText||"quiet")+"<br>"+
  "Dawn checkpoint "+(a.checkpoint?"ON":"OFF")+
  " · "+(a.checkpointSaves||0)+" saved"+
  (a.checkpointPending?", one pending":"")+"<br>"+
  "Laptop display · "+
  esc(a.lastDisplayText||"not run yet")+
  " ("+(a.displayChecks||0)+" checks)<br>"+
  "Ration bakery chapter "+Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.loavesOn||0)+
  "/8 loaves on the shelf (food)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Derelict lighthouse south-east horizon · "+
  (b.lightParts||0)+" parts, lamp "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, side kitchen at chapter 3, rear ladder "+
  "at 6, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Noise whisper "+(a.noise?"ON":"OFF")+
  " while placing generator or turret near a bed<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r82='firstLight'>First-light whisper "+
  (a.firstLight?"off":"on")+"</button>"+
  "<button data-r82='checkpoint'>Dawn checkpoint "+
  (a.checkpoint?"off":"on")+"</button>"+
  "<button data-r82='runDisplay'>Check laptop display</button>"+
  "<button data-r82='sounds'>Bakery sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r82='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r82='noise'>Noise whisper "+
  (a.noise?"off":"on")+"</button>"+
  "<button data-r82='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r82='copyreport'>Copy round 82 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r82]").forEach(
  function(btn){var act=btn.getAttribute("data-r82");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="runDisplay"){
     if(window.DF82A)DF82A.runDisplay();return;}
    if(act==="copyreport"){
     if(window.DF82A)DF82A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF82A)DF82A.setPrefs(next);
    if(window.DF82B)DF82B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"82"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"82");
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
 return {v:1,firstLight:!!a.firstLight,
  checkpoint:!!a.checkpoint,display:!!a.display,
  sounds:!!a.sounds,beacon:!!a.beacon,noise:!!a.noise,
  kitOn:!!a.kitOn,shows:a.shows||0,
  checkpointSaves:a.checkpointSaves||0,
  displayChecks:a.displayChecks||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF82A)DF82A.setPrefs(data);
 if(window.DF82B)DF82B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF81&&DF81.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R82~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R82~");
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
     "the Round 82 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF81&&
      DF81.state().ready&&window.DF82A&&window.DF82B&&
      DF82B.state().ready))return;
 S.ready=true;
 if(window.DF82A)DF82A.css();
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF82A)DF82A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest82/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("first-light-whisper",function(){
  var night=DF82A.firstLightReadout("night",.3,2,false,false);
  var fine=DF82A.firstLightReadout("day",.9,40,false,false);
  var hurt=DF82A.firstLightReadout("day",.3,40,false,true);
  var both=DF82A.firstLightReadout("day",.3,2,true,false);
  return !night.show&&!fine.show&&hurt.show&&hurt.hurt&&
   !hurt.hungry&&both.hurt&&both.hungry&&
   /checkpoint pending/.test(hurt.text)&&
   /checkpoint saved/.test(both.text)?
   hurt.text+" | "+both.text:false;});
 step("dawn-checkpoint",function(){
  var due=DF82A.dawnDecision(true,"day",true,false,false);
  var busy=DF82A.dawnDecision(true,"day",true,false,true);
  var susp=DF82A.dawnDecision(true,"day",true,true,false);
  var none=DF82A.dawnDecision(false,"day",true,false,false);
  return due.save&&!busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&!none.save?
   "dawn crossing saves, busy and suspended postpone, "+
   "no crossing stays quiet":false;});
 step("laptop-display",function(){
  var big=DF82A.displayReadout(1920,1080,2);
  var mid=DF82A.displayReadout(1366,768,1);
  var small=DF82A.displayReadout(1024,600,1);
  var none=DF82A.displayReadout(0,0,1);
  return big.ok&&/roomy/.test(big.text)&&
   /standard/.test(mid.text)&&/compact/.test(small.text)&&
   !none.ok?big.text+" | "+mid.text:false;});
 step("bakery-yard",function(){
  var f1=DF82B.refreshYard(0,1);
  var f3=DF82B.refreshYard(44,3);
  var f5=DF82B.refreshYard(95,5);
  DF82B.refreshYard();
  var b=DF82B.state();
  return b.yard&&b.yardParts>=60&&
   f1.loaves===0&&f3.loaves===6&&f5.loaves===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   b.yardParts+" parts, loaves track food 0/6/8, "+
   "chapters 2-5 add visible stages":false;});
 step("lighthouse",function(){
  var b=DF82B.state();
  return b.light&&b.lightParts>=45?
   b.lightParts+" parts south-east horizon, banded "+
   "tower, gallery, lamp room, keeper cottage":false;});
 step("truck-kit",function(){
  var t1=DF82B.refreshKit(1);
  var t3=DF82B.refreshKit(3);
  var t6=DF82B.refreshKit(6);
  DF82B.refreshKit();
  var b=DF82B.state();
  return b.kit&&b.kitParts>=24&&
   !t1.kitchen&&t3.kitchen&&!t3.ladder&&t6.ladder&&
   t6.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; side kitchen at "+
   "chapter 3, rear ladder and tank at 6":false;});
 step("noise-whisper",function(){
  var structs=[{type:"bed",x:2,z:0},
   {type:"storage",x:1,z:0}];
  var close=DF82B.noiseReadout(0,0,"generator",structs);
  var audible=DF82B.noiseReadout(-3,0,"turret",structs);
  var far=DF82B.noiseReadout(20,20,"generator",structs);
  var wall=DF82B.noiseReadout(0,0,"wall",structs);
  return close.band==="too-close"&&close.dist===2&&
   audible.band==="audible"&&audible.dist===5&&
   far===null&&wall===null?
   close.text+" | "+audible.text+
   "; silent past 6m and for quiet builds":false;});
 step("export-chain-r82",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R82 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r82proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 82 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 82\n"+JSON.stringify(DF82.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF82={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,dawnText:a.dawnText,
   shows:a.shows,checkpointSaves:a.checkpointSaves,
   checkpointPending:a.checkpointPending,
   displayChecks:a.displayChecks,
   lastDisplayText:a.lastDisplayText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,loavesOn:b.loavesOn,
   yardCulled:b.yardCulled,light:b.light,
   lightParts:b.lightParts,lightCulled:b.lightCulled,
   kit:b.kit,kitParts:b.kitParts,kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 83: return-time whisper, chapter checkpoint
   autosave, laptop frame probe. Publishes DF83A. */
(function(){
"use strict";
var S={ready:false,errors:0,returnTrip:true,
 checkpoint:true,probe:true,sounds:true,beacon:true,
 lane:true,kitOn:true,shows:0,checkpointSaves:0,
 probeRuns:0,lastProbe:null,lastChapter:0,
 pendingAt:0,pendingChapter:0,lastHTML:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r83")||"null");
 if(p){["returnTrip","checkpoint","probe","sounds",
  "beacon","lane","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["shows","checkpointSaves","probeRuns"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}
}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r83",JSON.stringify({
  returnTrip:S.returnTrip,checkpoint:S.checkpoint,
  probe:S.probe,sounds:S.sounds,beacon:S.beacon,
  lane:S.lane,kitOn:S.kitOn,shows:S.shows,
  checkpointSaves:S.checkpointSaves,
  probeRuns:S.probeRuns}))}catch(e){}}
function returnReadout(phase,dist,phaseLeft){
 if(phase!=="day"&&phase!=="dusk")
  return {show:false,text:""};
 var d=Math.max(0,Number(dist)||0);
 var left=Math.max(0,Number(phaseLeft)||0);
 var walkSec=d/5.7;
 if(d<38||walkSec<left*.3)
  return {show:false,text:"",walkSec:walkSec};
 var mins=walkSec<90?Math.round(walkSec)+" sec":
  (Math.round(walkSec/60*10)/10)+" min";
 var tight=walkSec>=left*.8;
 return {show:true,tight:tight,dist:Math.round(d),
  walkSec:Math.round(walkSec),
  text:"return trip · "+Math.round(d)+"m home, about "+
   mins+" on foot"+(tight?
   ", leave now or walk in the dark":
   ", daylight is getting thin")};}
function chapterDecision(prev,now,playing,suspended,busy){
 if(!(now>prev&&prev>0))
  return {save:false,reason:"no chapter advance"};
 if(!playing)return {save:false,postpone:true,
  reason:"not in a run"};
 if(suspended)return {save:false,postpone:true,
  reason:"autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:"sheet or modal open"};
 return {save:true,reason:"chapter checkpoint due"};}
function probeReadout(samples){
 var arr=(Array.isArray(samples)?samples:[])
  .filter(function(n){return isFinite(n)&&n>0&&n<250})
  .sort(function(a,b){return a-b});
 if(arr.length<12)
  return {ok:false,text:"laptop frame probe · "+
   "not enough frames sampled"};
 var med=arr[Math.floor(arr.length/2)];
 var p95=arr[Math.min(arr.length-1,
  Math.floor(arr.length*.95))];
 var fps=Math.round(1000/med);
 var verdict=med<=11?"high-refresh headroom":
  med<=18?"smooth on this laptop":
  med<=28?"playable, balanced quality suits it":
  "strained, low quality recommended";
 return {ok:true,medianMs:Math.round(med*10)/10,
  p95Ms:Math.round(p95*10)/10,fps:fps,
  text:"laptop frame probe · median "+
   (Math.round(med*10)/10)+"ms, p95 "+
   (Math.round(p95*10)/10)+"ms, about "+fps+
   " fps · "+verdict};}
function runProbe(){
 if(S._probing)return S.lastProbe;
 S._probing=true;var samples=[],last=performance.now();
 function frame(now){samples.push(now-last);last=now;
  if(samples.length<90){requestAnimationFrame(frame);return}
  S._probing=false;S.probeRuns++;storePrefs();
  var r=probeReadout(samples.slice(3));
  S.lastProbe=r;playSample("ui-switch7",.3);
  if(window.toast)toast("<b>Laptop frame probe.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+".",6800);
  refreshSections();}
 requestAnimationFrame(frame);
 return null;}
function css(){var st=document.createElement("style");
 st.textContent=
 "#r83ret{position:fixed;left:50%;"+
 "top:min(580px,calc(100vh - 234px));"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .35s;white-space:nowrap;"+
 "background:rgba(20,22,20,.86);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r83ret b{color:#e8b07a}"+
 "@media (max-width:760px){#r83ret{"+
 "top:min(566px,calc(100vh - 248px));"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);}
function retEl(){var el=document.getElementById("r83ret");
 if(!el){el=document.createElement("div");el.id="r83ret";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);}return el;}
function chapterNow(){var ch=window.G&&G.quests?
 Number(G.quests.chapter):1;
 return clamp(Math.round(ch)||1,1,7);}
function tick(){
 var playing=!!(window.G&&G.playing);
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var phase=window.G?G.phase:"",now=Date.now();
 var ch=chapterNow();
 if(playing&&S.lastChapter===0)S.lastChapter=ch;
 var d=chapterDecision(S.lastChapter,ch,playing,false,busy);
 if(d.save&&S.checkpoint&&!S.pendingAt){
  S.pendingAt=now+4000;S.pendingChapter=ch;}
 if(S.pendingAt&&now>=S.pendingAt){
  var suspended=false;
  try{suspended=!!(window.DF42&&
   DF42.state().suspended)}catch(e){}
  var d2=chapterDecision(S.lastChapter,
   S.pendingChapter,playing,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("chapter")!==false)}catch(e){}
   if(ok){S.checkpointSaves++;
    S.lastChapter=S.pendingChapter;S.pendingAt=0;
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+4000;
  else{S.lastChapter=ch;S.pendingAt=0;}}
 if(playing&&ch>S.lastChapter&&!S.pendingAt&&
    !S.checkpoint)S.lastChapter=ch;
 var dist=0;
 try{if(window.PL)dist=Math.hypot(PL.x-4,PL.z+3)}
 catch(e){}
 var r=returnReadout(phase,dist,
  window.G?G.phaseT:0);
 var on=S.returnTrip&&playing&&r.show&&!busy;
 var el=retEl();
 if(on&&el.style.opacity!==".94"){S.shows++;storePrefs();}
 if(!on){el.style.opacity="0";return}
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastHTML){el.innerHTML=html;S.lastHTML=html;}
 el.style.opacity=".94";}
function copyReport(){
 var a=window.DF83A?DF83A.state():{};
 var b=window.DF83B?DF83B.state():{};
 var text="Dead Frequency round 83 report\n"+
  "Return-trip whisper: "+(a.returnText||"quiet")+
  " ("+(a.shows||0)+" shows)\n"+
  "Chapter checkpoints saved: "+
  (a.checkpointSaves||0)+"\n"+
  "Laptop frame probe: "+
  (a.lastProbeText||"not run yet")+
  " ("+(a.probeRuns||0)+" runs)\n"+
  "Rainworks chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.barrelsOn||0)+
  "/8 barrels filled (water)\n"+
  "Relay mast parts: "+(b.mastParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", side toolbox at chapter 4, expedition rack at 7\n"+
  "Core-lane whisper while placing near the radio core\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 83 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function refreshSections(){try{if(window.DF83&&
 DF83.refreshSections)DF83.refreshSections()}catch(e){}}
window.DF83A={returnReadout:returnReadout,
 chapterDecision:chapterDecision,
 probeReadout:probeReadout,runProbe:runProbe,
 copyReport:copyReport,css:css,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["returnTrip","checkpoint","probe","sounds",
   "beacon","lane","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["shows","checkpointSaves","probeRuns"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.checkpoint)S.pendingAt=0;storePrefs();},
 state:function(){
  var dist=0;
  try{if(window.PL)dist=Math.hypot(PL.x-4,PL.z+3)}
  catch(e){}
  var r=returnReadout(window.G?G.phase:"",dist,
   window.G?G.phaseT:0);
  return {returnTrip:S.returnTrip,
   checkpoint:S.checkpoint,probe:S.probe,
   sounds:S.sounds,beacon:S.beacon,lane:S.lane,
   kitOn:S.kitOn,returnText:r.show?r.text:"quiet",
   shows:S.shows,checkpointSaves:S.checkpointSaves,
   checkpointPending:!!S.pendingAt,
   probeRuns:S.probeRuns,
   lastProbeText:S.lastProbe?S.lastProbe.text:null,
   errors:S.errors};}};
})();
;
/* Round 83 continued: rainworks yard, relay mast, truck
   expedition kit, core-lane whisper, culling. DF83B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 lane:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,barrels:[],barrelsOn:-1,
 signMat:null,gaugeMat:null,yardCulled:false,
 mast:null,mastParts:0,lampMat:null,mastCulled:false,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastLaneHTML:"",lastSoundAt:0,lastMastAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r83")||"null");
 if(p)["sounds","beacon","lane","kitOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
 var b=BABYLON.MeshBuilder.CreateBox("r83bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r83cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r83tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g){g.getChildMeshes().forEach(function(m){
 m.isPickable=false;
 try{m.computeWorldMatrix(true);
  m.refreshBoundingInfo()}catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function barrel(parent,x,z,steel,iron,waterMat){
 var n=stageNode(parent,"r83barrel");
 n.position.set(x,0,z);
 cy(n,0,.55,0,.78,1.1,steel,14);
 [.25,.85].forEach(function(y){
  var hoop=tor(n,0,y,0,.8,.04,iron);
  hoop.rotation.x=Math.PI/2;});
 var fill=stageNode(n,"r83fill");
 cy(fill,0,1.12,0,.66,.06,waterMat,14);
 return fill;}
function barrelsFor(water){var n=Number(water)||0;
 return n>=80?8:n>=56?7:n>=38?6:n>=25?5:
  n>=16?4:n>=9?3:n>=4?2:n>=1?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r83yard",scene);
 var wood=mat("r83y_wood","#7a5c3a"),
  darkWood=mat("r83y_dwood","#54402a"),
  steel=mat("r83y_steel","#454e4a"),
  iron=mat("r83y_iron","#2e3436"),
  olive=mat("r83y_olive","#596348"),
  cream=mat("r83y_cream","#ddd6c2"),
  amber=mat("r83y_amber","#d58b45"),
  canvas=mat("r83y_canvas","#8a7f63"),
  slate=mat("r83y_slate","#3d5a63"),
  waterMat=mat("r83y_water","#4d7285","#12262e");
 bx(g,0,.07,0,16,.14,10.5,mat("r83y_gravel","#565a54"));
 /* ch1: pump shed, big tank, gutter run, barrels */
 bx(g,-3.8,1.5,-3.2,7,3,.35,slate);
 bx(g,-7.15,1.5,-1.2,.35,3,4.3,slate);
 bx(g,-.45,1.5,-1.2,.35,3,4.3,slate);
 var roof=bx(g,-3.8,3.25,-2,7.8,.16,4.9,iron);
 roof.rotation.x=.12;
 segment(g,[-7.4,3.05,.35],[.2,2.55,.35],.14,steel);
 segment(g,[.2,2.55,.35],[.2,.6,.35],.12,steel);
 cy(g,3.4,1.7,-2.6,3.1,3.4,steel,16);
 cy(g,3.4,3.65,-2.6,.35,.6,slate,16,3.15);
 [.7,1.7,2.7].forEach(function(y){
  var band=tor(g,3.4,y,-2.6,3.12,.05,iron);
  band.rotation.x=Math.PI/2;});
 bx(g,3.4,.45,-.85,.5,.9,.3,iron);
 cy(g,-3.8,.8,-1,1.1,1.6,olive,12);
 bx(g,-3.8,1.75,-1,1.3,.14,1.3,iron);
 segment(g,[-3.2,1.4,-1],[1.9,1.1,-2.2],.1,steel);
 bx(g,-3.8,2.45,-3,3.2,.65,.06,cream);
 bx(g,-3.8,2.45,-2.96,1.9,.32,.04,slate);
 S.barrels=[];
 for(var bi=0;bi<8;bi++)
  S.barrels.push(barrel(g,-6.4+bi*1.55,2.6,
   bi%2?olive:steel,iron,waterMat));
 bx(g,6.2,.5,1.8,1.8,1,1.2,wood);
 for(var ji=0;ji<3;ji++)
  cy(g,5.7+ji*.5,1.2,1.8,.36,.42,cream,10);
 /* ch2: filter beds, hand pump, hose reel */
 var st2=stageNode(g,"r83yard_ch2");
 for(var fi=0;fi<3;fi++){
  bx(st2,5.6,.35,-3.6+fi*1.5,2.6,.7,1.25,darkWood);
  bx(st2,5.6,.74,-3.6+fi*1.5,2.3,.1,.95,
   fi%2?canvas:waterMat);}
 cy(st2,-6.6,.75,.6,.34,1.5,iron,10);
 segment(st2,[-6.6,1.45,.6],[-5.7,1.75,.6],.07,iron);
 segment(st2,[-6.6,1.3,.6],[-6.15,.85,.6],.06,steel);
 var reel=tor(st2,6.8,1.05,3.6,1.15,.16,olive);
 reel.rotation.y=.5;
 bx(st2,6.8,.5,3.6,.16,1,.16,darkWood);
 segment(st2,[6.5,.9,3.5],[4.6,.25,2.9],.06,olive);
 S.yardStages[2]=st2;
 /* ch3: lit sign, gauge board, lanterns */
 var st3=stageNode(g,"r83yard_ch3");
 bx(st3,7.4,2.5,4.2,.16,5,.16,darkWood);
 S.signMat=mat("r83y_sign","#cfe3ea","#000000");
 bx(st3,7.4,4.55,4.2,2.7,1.05,.1,S.signMat);
 bx(st3,7.4,4.55,4.28,1.8,.55,.04,slate);
 bx(st3,7.4,5.16,4.2,2.9,.12,.2,iron);
 [[-7.4,4.3],[7.4,-4.3]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,-1.2,1.2,4.35,1.6,2.4,.1,slate,.15);
 S.gaugeMat=mat("r83y_gauge","#9fc5c9","#000000");
 for(var gi=0;gi<5;gi++)
  bx(st3,-1.2,2.05-gi*.38,4.42,
   .9-gi*.1,.16,.04,S.gaugeMat,.15);
 segment(st3,[7.4,4.9,4.2],[-7.4,3.9,4.3],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,5.6-li*2.05,4.62-li*.14,4.26,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: second tank, settling pond, cart */
 var st4=stageNode(g,"r83yard_ch4");
 cy(st4,-6.2,1.45,-3.6,2.4,2.9,olive,14);
 cy(st4,-6.2,3.15,-3.6,.3,.55,slate,14,2.45);
 var band4=tor(st4,-6.2,1.45,-3.6,2.42,.05,iron);
 band4.rotation.x=Math.PI/2;
 cy(st4,1.8,.18,4,3.6,.36,waterMat,18);
 var rim=tor(st4,1.8,.36,4,3.6,.09,darkWood);
 rim.rotation.x=Math.PI/2;
 bx(st4,4.9,.75,4.1,2.4,.16,1.3,wood,-.2);
 [[4.1,3.7],[5.7,4.5]].forEach(function(p){
  var wheel=tor(st4,p[0],.55,p[1],1.05,.11,darkWood);
  wheel.rotation.y=-.2;});
 for(var ci=0;ci<3;ci++)
  cy(st4,4.4+ci*.55,1.15,4.1,.44,.62,steel,12);
 S.yardStages[4]=st4;
 /* ch5: wind pump, beacon, bottling bench */
 var st5=stageNode(g,"r83yard_ch5");
 [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]].forEach(
  function(p){segment(st5,
   [-.2+p[0],0,-4.3+p[1]],[-.2,5.6,-4.3],.07,iron);});
 for(var wi=0;wi<8;wi++){
  var a=wi/8*Math.PI*2;
  var blade=bx(st5,-.2+Math.cos(a)*1.05,
   6.1+Math.sin(a)*1.05,-4.05,.34,1.15,.05,cream);
  blade.rotation.z=a+Math.PI/2;}
 cy(st5,-.2,6.1,-4.05,.42,.3,amber,12)
  .rotation.x=Math.PI/2;
 bx(st5,7.4,3.1,-4.4,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r83y_beacon","#9fc5c9","#000000");
 bx(st5,7.4,6.55,-4.4,.55,.7,.55,S.beaconMat);
 bx(st5,7.4,7,-4.4,.72,.14,.72,iron);
 bx(st5,-4.6,.55,4,2.6,1.1,1.1,wood);
 for(var ni=0;ni<5;ni++)
  cy(st5,-5.5+ni*.45,1.3,4,.24,.42,waterMat,10);
 S.yardStages[5]=st5;
 g.position.set(58,0,-84);g.rotation.y=-.4;
 finish(g);S.yard=g;refreshYard();}
function refreshYard(forceWater,forceChapter){
 if(!S.yard)return {parts:0,barrels:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var water=forceWater!=null?forceWater:resNow("water");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var barrels=barrelsFor(water);
 S.barrels.forEach(function(t,i){
  t.setEnabled(i<barrels)});
 S.yardChapter=chapter;S.barrelsOn=barrels;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,barrels:barrels,
  chapter:chapter};}
function buildMast(){
 if(S.mast||!window.scene)return;
 var g=new BABYLON.TransformNode("r83mast",scene);
 var steel=mat("r83m_steel","#454e4a"),
  iron=mat("r83m_iron","#2e3436"),
  rust=mat("r83m_rust","#9a4a32"),
  cream=mat("r83m_cream","#ddd6c2"),
  slate=mat("r83m_slate","#3d5a63"),
  olive=mat("r83m_olive","#596348"),
  amber=mat("r83m_amber","#d58b45"),
  rock=mat("r83m_rock","#4c4f4a");
 for(var ri=0;ri<8;ri++){
  var a=ri/8*Math.PI*2;
  bx(g,Math.cos(a)*8,.5,Math.sin(a)*8,
   3,1.4,2.4,rock,a,ri%3*.05);}
 cy(g,0,.7,0,11,1.4,rock,16,9.5);
 var H=38,levels=9;
 for(var lv=0;lv<levels;lv++){
  var y0=lv*H/levels,y1=(lv+1)*H/levels;
  var w0=3.4-(lv/levels)*2.5,w1=3.4-((lv+1)/levels)*2.5;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){
   segment(g,[c[0]*w0,y0,c[1]*w0],
    [c[0]*w1,y1,c[1]*w1],.13,lv%2?rust:steel);});
  [[-w1,-w1,w1,-w1],[w1,-w1,w1,w1],
   [w1,w1,-w1,w1],[-w1,w1,-w1,-w1]].forEach(
   function(e){segment(g,[e[0],y1,e[1]],
    [e[2],y1,e[3]],.07,steel);});
  segment(g,[-w0,y0,-w0],[w1,y1,-w1],.05,iron);
  segment(g,[w0,y0,w0],[-w1,y1,w1],.05,iron);}
 bx(g,0,H+1.1,0,.22,2.4,.22,iron);
 S.lampMat=mat("r83m_lamp","#e8a08a","#000000");
 bx(g,0,H+2.55,0,.62,.62,.62,S.lampMat);
 for(var di=0;di<3;di++){
  var dy=14+di*9,dw=3.4-(dy/H)*2.5;
  var dish=cy(g,dw+1.1,dy,0,2.6-di*.4,.5,cream,16,.7);
  dish.rotation.z=Math.PI/2.4;
  segment(g,[dw,dy,0],[dw+1.6,dy+.7,0],.06,iron);
  bx(g,-dw-.5,dy+2,0,.18,3.4,.18,iron);
  bx(g,-dw-.5,dy+3.6,0,.5,.5,.5,amber);}
 bx(g,6.8,1.6,3.2,5.6,3.2,4.2,slate,.35);
 var kroof=bx(g,6.8,3.4,3.2,6.2,.18,4.8,rust,.35);
 kroof.rotation.x=.1;
 bx(g,6.8,1.4,5.35,1.1,2.2,.12,iron,.35);
 bx(g,-6.4,1.1,-3,3.8,2.2,2.6,olive,-.4);
 bx(g,-6.4,2.35,-3,4.2,.16,3,slate,-.4);
 segment(g,[0,H,0],[30,1,16],.05,iron);
 segment(g,[0,H,0],[-28,1,18],.05,iron);
 segment(g,[0,H,0],[6,1,-32],.05,iron);
 g.position.set(-186,0,84);g.rotation.y=.6;
 finish(g);S.mast=g;
 S.mastParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r83kit",scene);
 g.parent=truck;
 var steel=mat("r83t_steel","#454e4a"),
  iron=mat("r83t_iron","#2e3436"),
  olive=mat("r83t_olive","#596348"),
  amber=mat("r83t_amber","#d58b45"),
  cream=mat("r83t_cream","#ddd6c2"),
  slate=mat("r83t_slate","#3d5a63"),
  rust=mat("r83t_rust","#9a4a32");
 /* ch4: side toolbox, shovel, axe, coiled rope */
 var st4=stageNode(g,"r83kit_ch4");
 bx(st4,1.14,1.02,-.7,.24,.8,1.7,rust);
 bx(st4,1.28,1.02,-.7,.05,.6,1.45,cream);
 [-1.25,-.7,-.15].forEach(function(z){
  bx(st4,1.31,1.02,z,.04,.16,.22,iron);});
 bx(st4,1.14,1.5,-.7,.3,.12,1.8,iron);
 segment(st4,[1.3,.55,.55],[1.3,1.75,.15],.05,olive);
 bx(st4,1.3,.42,.62,.2,.34,.06,steel);
 segment(st4,[1.3,.6,1.05],[1.3,1.6,.75],.05,olive);
 bx(st4,1.3,1.68,.72,.07,.3,.42,steel);
 var rope=tor(st4,1.3,1.15,1.35,.5,.09,cream);
 rope.rotation.y=Math.PI/2;
 var rope2=tor(st4,1.3,.78,1.35,.42,.08,cream);
 rope2.rotation.y=Math.PI/2;
 S.kitStages[4]=st4;
 /* ch7: expedition rack, banner, crates, beacon */
 var st7=stageNode(g,"r83kit_ch7");
 [[-1,-2.3],[1,-2.3],[-1,.9],[1,.9]].forEach(
  function(p){segment(st7,[p[0],1.5,p[1]],
   [p[0],2.75,p[1]],.06,iron);});
 segment(st7,[-1,2.75,-2.3],[1,2.75,-2.3],.06,iron);
 segment(st7,[-1,2.75,.9],[1,2.75,.9],.06,iron);
 segment(st7,[-1,2.75,-2.3],[-1,2.75,.9],.06,iron);
 segment(st7,[1,2.75,-2.3],[1,2.75,.9],.06,iron);
 bx(st7,-.5,2.95,-1.7,.85,.4,1.1,olive);
 bx(st7,.48,2.92,-1.65,.8,.34,1,slate);
 bx(st7,0,2.9,.25,1.5,.3,1.1,cream);
 bx(st7,0,3.12,.25,1.54,.08,.3,amber);
 segment(st7,[0,2.75,-2.45],[0,4.15,-2.45],.04,iron);
 bx(st7,.42,3.82,-2.45,.82,.5,.04,amber);
 bx(st7,.42,3.82,-2.42,.55,.28,.03,cream);
 S.kitBeaconMat=mat("r83t_beacon","#e8a08a","#000000");
 bx(st7,-1,2.95,.9,.3,.34,.3,S.kitBeaconMat);
 bx(st7,1,2.95,.9,.3,.34,.3,S.kitBeaconMat);
 S.kitStages[7]=st7;
 finish(g);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,toolbox:false,rack:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[4])S.kitStages[4].setEnabled(chapter>=4);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  toolbox:chapter>=4,rack:chapter>=7,chapter:chapter};}
function laneReadout(x,z,type){
 if(!type||type==="wall"||type==="gate"||
    type==="spikes"||type==="wire"||type==="mine")
  return null;
 var d=Math.hypot((Number(x)||0)-4,(Number(z)||0)+3);
 if(d>5)return null;
 var dist=Math.round(d*10)/10;
 return {band:d<3?"blocking":"tight",dist:dist,
  text:"core lane · "+dist+"m from the radio core, "+
   (d<3?"this blocks the defence lane around it":
   "tight to the core, leave room to fight")};}
function laneEl(){
 var el=document.getElementById("r83lane");
 if(!el){el=document.createElement("div");
  el.id="r83lane";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(694px,calc(100vh - 112px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function laneTick(){
 var el=laneEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.lane&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=laneReadout(ghost.x,ghost.z,ghost.type);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.band==="blocking"?"#bc5146":"#d58b45")+
  "'>Core lane</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastLaneHTML){
  el.innerHTML=html;S.lastLaneHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-58,PL.z+84);
  var cy2=dy>130;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.mast){var dm=Math.hypot(PL.x+186,PL.z-84);
  var cm=dm>280;if(cm!==S.mastCulled){
   S.mastCulled=cm;S.mast.setEnabled(!cm);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.55,.72,.8):
  new BABYLON.Color3(0,0,0);
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.4,.65,.7):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.5,.75,.82):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitBeaconMat)S.kitBeaconMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7&&
  Math.floor(now/1800)%2===0?
  new BABYLON.Color3(.9,.45,.3):
  new BABYLON.Color3(0,0,0);}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-58,PL.z+84);
 if(d<16&&now-S.lastSoundAt>26000){
  S.lastSoundAt=now;
  playSample("rain-light",clamp(.3-d*.014,.05,.3));}
 var dm=Math.hypot(PL.x+186,PL.z-84);
 if(dm<55&&now-S.lastMastAt>30000){
  S.lastMastAt=now;
  playSample("static",clamp(.32-dm*.004,.05,.32));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)laneTick();}catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF82&&
      DF82.state().ready))return;
 S.ready=true;
 buildYard();buildMast();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.mast)buildMast();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF83B={refreshYard:refreshYard,
 barrelsFor:barrelsFor,refreshKit:refreshKit,
 laneReadout:laneReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","lane","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,barrelsOn:S.barrelsOn,
  yardCulled:S.yardCulled,mast:!!S.mast,
  mastParts:S.mastParts,mastCulled:S.mastCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 83 wiring: panel section, R83 save trailer, proof. */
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
function aState(){try{return window.DF83A?DF83A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF83B?DF83B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~"];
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
 var finalOk=false,tail=code.split("~R83~");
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
 return "<div id='"+idPrefix+"83' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>RETURN TRIP · RAINWORKS "+
  "· RELAY MAST · ROUND 83</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Return-trip whisper "+(a.returnTrip?"ON":"OFF")+
  " · "+esc(a.returnText||"quiet")+"<br>"+
  "Chapter checkpoint "+(a.checkpoint?"ON":"OFF")+
  " · "+(a.checkpointSaves||0)+" saved"+
  (a.checkpointPending?", one pending":"")+"<br>"+
  "Laptop frame probe · "+
  esc(a.lastProbeText||"not run yet")+
  " ("+(a.probeRuns||0)+" runs)<br>"+
  "Rainworks chapter "+Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.barrelsOn||0)+
  "/8 barrels filled (water)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Relay mast west horizon · "+
  (b.mastParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, side toolbox at chapter 4, expedition rack "+
  "at 7, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Core-lane whisper "+(a.lane?"ON":"OFF")+
  " while placing near the radio core<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r83='returnTrip'>Return-trip whisper "+
  (a.returnTrip?"off":"on")+"</button>"+
  "<button data-r83='checkpoint'>Chapter checkpoint "+
  (a.checkpoint?"off":"on")+"</button>"+
  "<button data-r83='runProbe'>Probe laptop frames</button>"+
  "<button data-r83='sounds'>Rainworks sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r83='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r83='lane'>Core-lane whisper "+
  (a.lane?"off":"on")+"</button>"+
  "<button data-r83='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r83='copyreport'>Copy round 83 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r83]").forEach(
  function(btn){var act=btn.getAttribute("data-r83");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="runProbe"){
     if(window.DF83A)DF83A.runProbe();return;}
    if(act==="copyreport"){
     if(window.DF83A)DF83A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF83A)DF83A.setPrefs(next);
    if(window.DF83B)DF83B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"83"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"83");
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
 return {v:1,returnTrip:!!a.returnTrip,
  checkpoint:!!a.checkpoint,probe:!!a.probe,
  sounds:!!a.sounds,beacon:!!a.beacon,lane:!!a.lane,
  kitOn:!!a.kitOn,shows:a.shows||0,
  checkpointSaves:a.checkpointSaves||0,
  probeRuns:a.probeRuns||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF83A)DF83A.setPrefs(data);
 if(window.DF83B)DF83B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF82&&DF82.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R83~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R83~");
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
     "the Round 83 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF82&&
      DF82.state().ready&&window.DF83A&&window.DF83B&&
      DF83B.state().ready))return;
 S.ready=true;
 if(window.DF83A)DF83A.css();
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF83A)DF83A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest83/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("return-trip-whisper",function(){
  var near=DF83A.returnReadout("day",20,60);
  var fine=DF83A.returnReadout("day",60,300);
  var thin=DF83A.returnReadout("day",90,30);
  var tight=DF83A.returnReadout("dusk",120,20);
  var night=DF83A.returnReadout("night",120,20);
  return !near.show&&!fine.show&&thin.show&&
   !thin.tight&&tight.show&&tight.tight&&
   !night.show?thin.text+" | "+tight.text:false;});
 step("chapter-checkpoint",function(){
  var due=DF83A.chapterDecision(2,3,true,false,false);
  var busy=DF83A.chapterDecision(2,3,true,false,true);
  var susp=DF83A.chapterDecision(2,3,true,true,false);
  var same=DF83A.chapterDecision(3,3,true,false,false);
  return due.save&&!busy.save&&busy.postpone&&
   !susp.save&&susp.postpone&&!same.save?
   "chapter advance saves, busy and suspended "+
   "postpone, no advance stays quiet":false;});
 step("laptop-frame-probe",function(){
  var fast=[],slow=[],i;
  for(i=0;i<40;i++)fast.push(16.7);
  for(i=0;i<40;i++)slow.push(41);
  var a=DF83A.probeReadout(fast);
  var b=DF83A.probeReadout(slow);
  var none=DF83A.probeReadout([16,17]);
  return a.ok&&a.fps===60&&/smooth/.test(a.text)&&
   b.ok&&/strained/.test(b.text)&&!none.ok?
   a.text+" | "+b.text:false;});
 step("rainworks-yard",function(){
  var f1=DF83B.refreshYard(0,1);
  var f3=DF83B.refreshYard(38,3);
  var f5=DF83B.refreshYard(95,5);
  DF83B.refreshYard();
  var b=DF83B.state();
  return b.yard&&b.yardParts>=60&&
   f1.barrels===0&&f3.barrels===6&&f5.barrels===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   b.yardParts+" parts, barrels track water 0/6/8, "+
   "chapters 2-5 add visible stages":false;});
 step("relay-mast",function(){
  var b=DF83B.state();
  return b.mast&&b.mastParts>=90?
   b.mastParts+" parts west horizon, lattice tower, "+
   "dishes, relay hut, guy wires":false;});
 step("truck-kit",function(){
  var t1=DF83B.refreshKit(1);
  var t4=DF83B.refreshKit(4);
  var t7=DF83B.refreshKit(7);
  DF83B.refreshKit();
  var b=DF83B.state();
  return b.kit&&b.kitParts>=24&&
   !t1.toolbox&&t4.toolbox&&!t4.rack&&t7.rack&&
   t7.parts>t4.parts&&t4.parts>t1.parts?
   b.kitParts+" parts on the truck; side toolbox at "+
   "chapter 4, expedition rack at 7":false;});
 step("core-lane-whisper",function(){
  var block=DF83B.laneReadout(5,-3,"storage");
  var tight=DF83B.laneReadout(8,-3,"turret");
  var far=DF83B.laneReadout(20,20,"storage");
  var wall=DF83B.laneReadout(5,-3,"wall");
  return block.band==="blocking"&&block.dist===1&&
   tight.band==="tight"&&tight.dist===4&&
   far===null&&wall===null?
   block.text+" | "+tight.text+
   "; silent past 5m and for walls":false;});
 step("export-chain-r83",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R83 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r83proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 83 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 83\n"+JSON.stringify(DF83.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF83={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,returnText:a.returnText,
   shows:a.shows,checkpointSaves:a.checkpointSaves,
   checkpointPending:a.checkpointPending,
   probeRuns:a.probeRuns,
   lastProbeText:a.lastProbeText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,barrelsOn:b.barrelsOn,
   yardCulled:b.yardCulled,mast:b.mast,
   mastParts:b.mastParts,mastCulled:b.mastCulled,
   kit:b.kit,kitParts:b.kitParts,kitChapter:b.kitChapter,
   saveWrapped:S.saveWrapped,
   errors:S.errors+(a.errors||0)+(b.errors||0),
   proof:S.proof};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 84: whisper budget for a clean HUD, session
   checkpoint autosave, laptop display fit. DF84A. */
(function(){
"use strict";
var S={ready:false,errors:0,budget:true,checkpoint:true,
 sounds:true,beacon:true,power:true,kitOn:true,
 dims:0,checkpointSaves:0,fitRuns:0,lastFit:null,
 baseLoot:null,baseBuilt:null,pendingAt:0,
 pendingReason:"",lastVisible:0,plateCls:{}};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r84")||"null");
 if(p){["budget","checkpoint","sounds","beacon",
  "power","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["dims","checkpointSaves","fitRuns"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r84",JSON.stringify({
  budget:S.budget,checkpoint:S.checkpoint,
  sounds:S.sounds,beacon:S.beacon,power:S.power,
  kitOn:S.kitOn,dims:S.dims,
  checkpointSaves:S.checkpointSaves,
  fitRuns:S.fitRuns}))}catch(e){}}
/* ===== whisper budget: one urgent plate, one context ===== */
var WHISPERS=["r37buildchip","r37errand","r45buildhint",
 "r46phase","r47edge","r50ctx","r52count","r52danger",
 "r54dawn","r55hint","r56brief","r57signal","r59kit",
 "r60tutor","r61plate","r63whisper","r64bear",
 "r65brief","r65guide","r66brace","r67budget",
 "r67clear","r68afford","r68vitals","r69phase",
 "r69salvage","r70home","r70snap","r71mat","r71pack",
 "r72ghost","r72mag","r73cond","r73ghost","r74cover",
 "r74fuel","r75power","r75seal","r76breach",
 "r76reserve","r77footprint","r77threat","r78gate",
 "r78swing","r79access","r79core","r80clear",
 "r80dawn","r81heat","r81storm","r82dawn","r82noise",
 "r83lane","r83ret","r84power"];
var PRIORITY=["r52danger","r76breach","r77threat",
 "r83ret","r81storm","r75power","r74fuel","r68vitals",
 "r79core","r84power","r83lane","r66brace","r75seal",
 "r74cover","r79access","r67clear","r80clear",
 "r73cond","r72mag","r71pack","r70home","r69salvage",
 "r68afford","r67budget","r76reserve","r82noise",
 "r81heat","r78gate","r78swing","r77footprint"];
function chooseWhispers(ids,max){
 var list=(Array.isArray(ids)?ids:[]).slice();
 list.sort(function(a,b){
  var pa=PRIORITY.indexOf(a),pb=PRIORITY.indexOf(b);
  if(pa<0)pa=100+WHISPERS.indexOf(a);
  if(pb<0)pb=100+WHISPERS.indexOf(b);
  return pa-pb;});
 var keep=list.slice(0,Math.max(0,max||0));
 return {keep:keep,
  dim:list.slice(keep.length)};}
function css(){var st=document.createElement("style");
 st.textContent=".r84-dim{opacity:0!important;"+
  "pointer-events:none!important}";
 document.head.appendChild(st);}
function budgetTick(){
 var visible=[];
 WHISPERS.forEach(function(id){
  var el=document.getElementById(id);
  if(!el||!el.textContent.trim())return;
  var cs=window.getComputedStyle(el);
  if(cs.display==="none"){
   el.classList.remove("r84-dim");
   delete S.plateCls[id];return;}
  if(el.classList.contains("r84-dim")){
   /* Ignore our own dimming: the plate's own inline
      opacity (or unchanged on-class) decides candidacy,
      so a held-back warning is re-evaluated every tick. */
   if(el.style.opacity!==""){
    if(Number(el.style.opacity)>=.5)visible.push(id);
    else{el.classList.remove("r84-dim");
     delete S.plateCls[id];}
   }else if(S.plateCls[id]!==undefined&&
     el.className.replace(/\br84-dim\b/g,"")
      .replace(/\s+/g," ").trim()===S.plateCls[id]){
    visible.push(id);
   }else{el.classList.remove("r84-dim");
    delete S.plateCls[id];}
   return;}
  if(Number(cs.opacity||0)<.5)return;
  visible.push(id);});
 S.lastVisible=visible.length;
 if(!S.budget||!(window.G&&G.playing)){
  WHISPERS.forEach(function(id){
   var el=document.getElementById(id);
   if(el)el.classList.remove("r84-dim");});
  return;}
 var opening=G.day===1&&
  ((G.lootCount||0)<3||(G.builtCount||0)<1);
 var choice=chooseWhispers(visible,opening?1:2);
 choice.keep.forEach(function(id){
  document.getElementById(id)
   .classList.remove("r84-dim");});
 choice.dim.forEach(function(id){
  var el=document.getElementById(id);
  if(el&&!el.classList.contains("r84-dim")){
   S.plateCls[id]=el.className
    .replace(/\s+/g," ").trim();
   el.classList.add("r84-dim");S.dims++;}});
 if(choice.dim.length)storePrefs();}
/* ===== session checkpoint: loot haul or building spree ===== */
function checkpointDecision(baseLoot,loot,baseBuilt,built,
 playing,suspended,busy){
 if(!playing)return {save:false,reason:"not in a run"};
 var lootGain=(Number(loot)||0)-(Number(baseLoot)||0);
 var builtGain=(Number(built)||0)-(Number(baseBuilt)||0);
 if(lootGain<5&&builtGain<3)
  return {save:false,lootGain:lootGain,
   builtGain:builtGain,reason:"below threshold"};
 var reason=builtGain>=3?"building spree":"loot haul";
 if(suspended)return {save:false,postpone:true,
  reason:reason+" checkpoint postponed, autosave suspended"};
 if(busy)return {save:false,postpone:true,
  reason:reason+" checkpoint postponed, sheet or modal open"};
 return {save:true,lootGain:lootGain,
  builtGain:builtGain,reason:reason};}
function checkpointTick(){
 if(!(window.G&&G.playing))return;
 var loot=G.lootCount||0,built=G.builtCount||0;
 if(S.baseLoot===null||loot<S.baseLoot||built<S.baseBuilt){
  S.baseLoot=loot;S.baseBuilt=built;S.pendingAt=0;return;}
 if(!S.checkpoint){S.baseLoot=loot;S.baseBuilt=built;
  S.pendingAt=0;return;}
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var d=checkpointDecision(S.baseLoot,loot,
  S.baseBuilt,built,true,suspended,busy);
 var now=Date.now();
 if(d.save&&!S.pendingAt){
  S.pendingAt=now+2000;S.pendingReason=d.reason;}
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=checkpointDecision(S.baseLoot,loot,
   S.baseBuilt,built,true,suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("session")!==false)}catch(e){}
   if(ok){S.checkpointSaves++;
    S.baseLoot=loot;S.baseBuilt=built;S.pendingAt=0;
    playSample("paper1",.22);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop display fit ===== */
function fitReadout(w,h,dpr,cores,mem){
 w=Math.max(0,Number(w)||0);h=Math.max(0,Number(h)||0);
 dpr=clamp(Number(dpr)||1,.5,4);
 cores=Math.max(0,Number(cores)||0);
 mem=Math.max(0,Number(mem)||0);
 if(!w||!h)return {ok:false,
  text:"laptop display fit · no viewport measured"};
 var mp=w*h*dpr*dpr/1e6;
 var quality="med";
 if(w<1100||mp>7||(cores>0&&cores<=2)||
    (mem>0&&mem<=2))quality="low";
 else if(mp<=2.3&&cores>=8&&(mem===0||mem>=8))
  quality="high";
 var label=quality==="low"?"Low, fastest":
  quality==="high"?"High":"Medium, balanced";
 return {ok:true,quality:quality,
  megapixels:Math.round(mp*10)/10,
  text:"laptop display fit · "+Math.round(w)+"x"+
   Math.round(h)+" at "+dpr+"x, about "+
   (Math.round(mp*10)/10)+" effective megapixels · "+
   label+" quality suits this laptop"};}
function applyFit(){
 var r=fitReadout(window.innerWidth,window.innerHeight,
  window.devicePixelRatio||1,
  navigator.hardwareConcurrency||0,
  navigator.deviceMemory||0);
 S.lastFit=r;
 if(!r.ok)return r;
 if(window.G)G.quality=r.quality;
 ["qualSel","setQual"].forEach(function(id){
  var el=document.getElementById(id);
  if(el)el.value=r.quality;});
 try{if(typeof aN==="function")aN()}catch(e){}
 S.fitRuns++;storePrefs();playSample("ui-switch7",.3);
 if(window.toast)toast("<b>Laptop fit applied.</b><br>"+
  esc(r.text.split(" · ").slice(1).join(" · "))+".",6400);
 refreshSections();return r;}
function copyReport(){
 var a=window.DF84A?DF84A.state():{};
 var b=window.DF84B?DF84B.state():{};
 var text="Dead Frequency round 84 report\n"+
  "Whisper budget "+(a.budget?"on":"off")+
  ", "+(a.dims||0)+" extra plates held back, "+
  (a.visible||0)+" visible now\n"+
  "Session checkpoints saved: "+
  (a.checkpointSaves||0)+"\n"+
  "Laptop display fit: "+
  (a.lastFitText||"not applied yet")+
  " ("+(a.fitRuns||0)+" applies)\n"+
  "Print yard chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.noticesOn||0)+
  "/8 notices pinned (caps)\n"+
  "Clock tower parts: "+(b.towerParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", cab steps at chapter 2, work lamp at 5\n"+
  "Power-budget whisper while placing powered builds\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 84 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function refreshSections(){try{if(window.DF84&&
 DF84.refreshSections)DF84.refreshSections()}catch(e){}}
function tick(){budgetTick();checkpointTick();}
window.DF84A={chooseWhispers:chooseWhispers,
 checkpointDecision:checkpointDecision,
 fitReadout:fitReadout,applyFit:applyFit,
 copyReport:copyReport,css:css,tick:tick,
 setPrefs:function(p){if(!p)return;
  ["budget","checkpoint","sounds","beacon","power",
   "kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["dims","checkpointSaves","fitRuns"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.budget)WHISPERS.forEach(function(id){
   var el=document.getElementById(id);
   if(el)el.classList.remove("r84-dim");});
  if(S.checkpoint&&window.G){
   S.baseLoot=G.lootCount||0;
   S.baseBuilt=G.builtCount||0;S.pendingAt=0;}
  storePrefs();},
 state:function(){return {budget:S.budget,
  checkpoint:S.checkpoint,sounds:S.sounds,
  beacon:S.beacon,power:S.power,kitOn:S.kitOn,
  dims:S.dims,visible:S.lastVisible,
  checkpointSaves:S.checkpointSaves,
  checkpointPending:!!S.pendingAt,
  fitRuns:S.fitRuns,
  lastFitText:S.lastFit?S.lastFit.text:null,
  errors:S.errors};}};
})();
;
/* Round 84 continued: print yard, clock tower, truck
   cab/work-lamp kit, power-budget whisper. DF84B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 power:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,notices:[],noticesOn:-1,
 signMat:null,gaugeMat:null,yardCulled:false,
 tower:null,towerParts:0,clockMat:null,lampMat:null,
 hourHand:null,minHand:null,towerCulled:false,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 kitBeaconMat:null,lastPowerHTML:"",lastSoundAt:0,
 lastTowerAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r84")||"null");
 if(p)["sounds","beacon","power","kitOn"].forEach(
  function(k){if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
 var b=BABYLON.MeshBuilder.CreateBox("r84bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r84cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r84tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g){g.getChildMeshes().forEach(function(m){
 m.isPickable=false;
 try{m.computeWorldMatrix(true);
  m.refreshBoundingInfo()}catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function notice(parent,x,y,z,cream,ink,ry){
 var n=stageNode(parent,"r84notice");
 n.position.set(x,y,z);if(ry)n.rotation.y=ry;
 bx(n,0,0,0,.62,.82,.035,cream);
 bx(n,0,.24,.025,.44,.1,.02,ink);
 bx(n,0,.02,.025,.48,.05,.02,ink);
 bx(n,0,-.14,.025,.4,.05,.02,ink);
 bx(n,0,-.3,.025,.3,.05,.02,ink);
 return n;}
function noticesFor(caps){var n=Number(caps)||0;
 return n>=60?8:n>=45?7:n>=32?6:n>=22?5:
  n>=14?4:n>=8?3:n>=4?2:n>=1?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r84yard",scene);
 var wood=mat("r84y_wood","#7a5c3a"),
  darkWood=mat("r84y_dwood","#54402a"),
  steel=mat("r84y_steel","#454e4a"),
  iron=mat("r84y_iron","#2e3436"),
  olive=mat("r84y_olive","#596348"),
  cream=mat("r84y_cream","#ddd6c2"),
  amber=mat("r84y_amber","#d58b45"),
  canvas=mat("r84y_canvas","#8a7f63"),
  slate=mat("r84y_slate","#3d5a63"),
  rust=mat("r84y_rust","#9a4a32"),
  ink=mat("r84y_ink","#2e3436");
 bx(g,0,.07,0,16,.14,10.5,mat("r84y_gravel","#565a54"));
 /* ch1: press shed, flatbed press, rollers, paper */
 bx(g,-3.6,1.5,-3.4,7.4,3,.35,slate);
 bx(g,-7.15,1.5,-1.4,.35,3,4.3,slate);
 bx(g,-.05,1.5,-1.4,.35,3,4.3,slate);
 var roof=bx(g,-3.6,3.25,-2.2,8,.16,5,iron);
 roof.rotation.x=.1;
 bx(g,-3.6,2.5,-3.18,3.4,.65,.06,cream);
 bx(g,-3.6,2.5,-3.14,2,.3,.04,ink);
 bx(g,-3.7,.55,-1.5,4.6,.5,2.2,iron);
 bx(g,-3.7,1.05,-1.5,4.2,.16,1.8,cream);
 [-5.4,-3.7,-2].forEach(function(x){
  var roller=cy(g,x,1.45,-1.5,.55,1.9,steel,14);
  roller.rotation.x=Math.PI/2;});
 segment(g,[-5.6,1.8,-.5],[-5.6,2.8,.5],.07,iron);
 var wheel=tor(g,-5.6,2.95,.62,1,.09,rust);
 wheel.rotation.y=.4;
 for(var si=0;si<4;si++)
  bx(g,2.2+si*1.25,.35+si*.08,2.9,1.05,
   .7+si*.16,.8,si%2?canvas:cream,si*.12);
 for(var ii=0;ii<3;ii++){
  cy(g,5.9,0.55,-2.6+ii*1.05,.78,1.1,ink,14);
  var hoop=tor(g,5.9,.85,-2.6+ii*1.05,.8,.04,iron);
  hoop.rotation.x=Math.PI/2;}
 bx(g,3.2,.75,-3.4,2.6,1.5,1.1,wood);
 for(var ti=0;ti<5;ti++)
  bx(g,2.25+ti*.48,1.62,-3.4,.34,.24,.8,
   ti%2?steel:olive);
 S.notices=[];
 bx(g,-1.2,1.35,4.35,6.4,2.5,.14,darkWood,.08);
 for(var ni=0;ni<8;ni++)
  S.notices.push(notice(g,-3.85+ni*.76,
   ni%2?1.05:1.72,4.46,cream,
   ni%3?ink:rust,.08));
 /* ch2: drying lines, second board, ink bench */
 var st2=stageNode(g,"r84yard_ch2");
 [[-7.2,4.2],[7.2,4.2],[-7.2,-4.2],[7.2,-4.2]]
  .forEach(function(p){
   cy(st2,p[0],1.9,p[1],.15,3.8,darkWood,10);});
 segment(st2,[-7.2,3.7,4.2],[7.2,3.7,4.2],.03,iron);
 segment(st2,[-7.2,3.7,-4.2],[7.2,3.7,-4.2],.03,iron);
 for(var di=0;di<7;di++){
  bx(st2,-5.7+di*1.9,3.18,4.2,1.05,1,.035,
   di%2?cream:canvas,di*.05);
  bx(st2,-5.7+di*1.9,3.18,-4.2,1.05,1,.035,
   di%2?canvas:cream,-di*.04);}
 bx(st2,6.3,1.25,.8,.14,2.5,3.6,darkWood);
 for(var bi=0;bi<4;bi++)
  bx(st2,6.4,1.75-bi*.42,.8,.04,.3,2.6,
   bi%2?cream:amber);
 bx(st2,-6.4,.55,2.8,1.8,1.1,1,wood);
 cy(st2,-6.7,1.3,2.8,.42,.42,ink,12);
 cy(st2,-6.1,1.3,2.8,.42,.42,rust,12);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, type cases */
 var st3=stageNode(g,"r84yard_ch3");
 bx(st3,7.4,2.5,4.2,.16,5,.16,darkWood);
 S.signMat=mat("r84y_sign","#e8d9b0","#000000");
 bx(st3,7.4,4.55,4.2,2.8,1.05,.1,S.signMat);
 bx(st3,7.4,4.55,4.28,1.9,.55,.04,ink);
 bx(st3,7.4,5.16,4.2,3,.12,.2,iron);
 [[-7.4,4.3],[7.4,-4.3]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,.6,1.15,-4.35,3.2,2.3,.12,slate);
 S.gaugeMat=mat("r84y_gauge","#d4b96a","#000000");
 for(var gi=0;gi<4;gi++)
  bx(st3,.6,1.85-gi*.42,-4.27,2.5-gi*.3,.2,.04,
   S.gaugeMat);
 segment(st3,[7.4,4.9,4.2],[-7.4,3.9,4.3],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,5.6-li*2.05,4.62-li*.14,4.26,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: second press, bundle cart, paper store */
 var st4=stageNode(g,"r84yard_ch4");
 bx(st4,4.6,.5,.6,3.4,.45,1.7,rust,-.25);
 bx(st4,4.6,.92,.6,3,.14,1.4,cream,-.25);
 [-.9,0,.9].forEach(function(off){
  var r=cy(st4,4.6+off,1.3,.6,.46,1.45,steel,12);
  r.rotation.x=Math.PI/2;r.rotation.y=-.25;});
 bx(st4,-5.9,.75,-3.5,2.6,.16,1.4,wood,.2);
 [[-6.7,-3.9],[-5.1,-3.1]].forEach(function(p){
  var w=tor(st4,p[0],.55,p[1],1.05,.11,darkWood);
  w.rotation.y=.2;});
 for(var ci=0;ci<4;ci++)
  bx(st4,-6.6+ci*.55,1.1,-3.5,.46,.55,.8,
   ci%2?cream:canvas,.2);
 bx(st4,6.5,1.1,-3.7,2.2,2.2,1.6,olive);
 var proofRoof=bx(st4,6.5,2.32,-3.7,2.5,.14,1.9,iron);
 proofRoof.rotation.x=.08;
 S.yardStages[4]=st4;
 /* ch5: notice tower, beacon, bundle bench */
 var st5=stageNode(g,"r84yard_ch5");
 [[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]].forEach(
  function(p){segment(st5,
   [-.4+p[0],0,-4.2+p[1]],[-.4,5.4,-4.2],.07,iron);});
 bx(st5,-.4,3.4,-4.2,1.9,2.6,.12,darkWood);
 for(var pi=0;pi<6;pi++)
  bx(st5,-.95+(pi%3)*.55,4.05-Math.floor(pi/3)*1.05,
   -4.12,.42,.62,.035,pi%2?cream:amber);
 bx(st5,7.4,3.1,-4.4,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r84y_beacon","#d4b96a","#000000");
 bx(st5,7.4,6.55,-4.4,.55,.7,.55,S.beaconMat);
 bx(st5,7.4,7,-4.4,.72,.14,.72,iron);
 bx(st5,-4.8,.55,4,2.8,1.1,1.1,wood);
 for(var ni2=0;ni2<5;ni2++)
  bx(st5,-5.8+ni2*.5,1.28,4,.4,.36,.75,
   ni2%2?cream:canvas,ni2*.1);
 S.yardStages[5]=st5;
 g.position.set(18,0,58);g.rotation.y=.35;
 finish(g);S.yard=g;refreshYard();}
function refreshYard(forceCaps,forceChapter){
 if(!S.yard)return {parts:0,notices:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var caps=forceCaps!=null?forceCaps:resNow("caps");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var notices=noticesFor(caps);
 S.notices.forEach(function(t,i){
  t.setEnabled(i<notices)});
 S.yardChapter=chapter;S.noticesOn=notices;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,notices:notices,
  chapter:chapter};}
function buildTower(){
 if(S.tower||!window.scene)return;
 var g=new BABYLON.TransformNode("r84tower",scene);
 var stone=mat("r84c_stone","#8b8d84"),
  darkStone=mat("r84c_dstone","#5c6058"),
  cream=mat("r84c_cream","#ddd6c2"),
  rust=mat("r84c_rust","#9a4a32"),
  iron=mat("r84c_iron","#2e3436"),
  slate=mat("r84c_slate","#3d5a63"),
  olive=mat("r84c_olive","#596348"),
  amber=mat("r84c_amber","#d58b45"),
  rock=mat("r84c_rock","#4c4f4a");
 for(var ri=0;ri<9;ri++){
  var a=ri/9*Math.PI*2;
  bx(g,Math.cos(a)*10,.55,Math.sin(a)*10,
   3.4,1.5,2.6,rock,a,ri%3*.05);}
 cy(g,0,.7,0,15,1.4,darkStone,18,13);
 bx(g,0,2.2,0,8.6,3,8.6,stone);
 bx(g,0,4,0,9.2,.5,9.2,darkStone);
 for(var lv=0;lv<5;lv++){
  var w=7.4-lv*.55;
  bx(g,0,7+lv*4.4,0,w,4.4,w,lv%2?cream:stone);
  bx(g,0,9.25+lv*4.4,0,w+.55,.42,w+.55,darkStone);
  bx(g,0,7+lv*4.4,w/2+.04,.85,1.7,.1,
   lv%2?amber:slate);}
 [[-4.4,-4.4],[4.4,-4.4],[-4.4,4.4],[4.4,4.4]]
  .forEach(function(p){
   segment(g,[p[0],0,p[1]],
    [p[0]*.72,12,p[1]*.72],.85,darkStone);});
 bx(g,0,1.7,4.36,1.7,3.2,.18,iron);
 bx(g,0,1.7,4.48,1.25,2.7,.07,olive);
 for(var si=0;si<4;si++)
  bx(g,0,.22+si*.18,5.6-si*.32,3.4-si*.35,.18,.7,
   darkStone);
 /* clock chamber and face */
 bx(g,0,30.6,0,6.6,4.6,6.6,cream);
 bx(g,0,33.05,0,7.2,.5,7.2,darkStone);
 S.clockMat=mat("r84c_clock","#e8d9b0","#000000");
 var face=cy(g,0,30.8,3.38,4.7,.32,S.clockMat,24);
 face.rotation.x=Math.PI/2;
 var rim=tor(g,0,30.8,3.58,4.75,.14,iron);
 for(var ti=0;ti<12;ti++){
  var ta=ti/12*Math.PI*2;
  bx(g,Math.sin(ta)*1.92,30.8+Math.cos(ta)*1.92,3.62,
   .12,ti%3?.34:.52,.06,iron,0,-ta);}
 S.hourHand=stageNode(g,"r84hour");
 S.hourHand.position.set(0,30.8,3.68);
 bx(S.hourHand,0,.62,0,.2,1.35,.07,iron);
 S.minHand=stageNode(g,"r84minute");
 S.minHand.position.set(0,30.8,3.74);
 bx(S.minHand,0,.92,0,.13,1.95,.06,iron);
 cy(g,0,30.8,3.8,.34,.16,amber,12).rotation.x=Math.PI/2;
 /* belfry, spire, vane */
 [[-2.5,-2.5],[2.5,-2.5],[-2.5,2.5],[2.5,2.5]]
  .forEach(function(p){
   bx(g,p[0],35.4,p[1],.55,4.4,.55,stone);});
 bx(g,0,35.4,2.55,4.6,3.4,.18,slate);
 bx(g,0,35.4,-2.55,4.6,3.4,.18,slate);
 bx(g,2.55,35.4,0,.18,3.4,4.6,slate);
 bx(g,-2.55,35.4,0,.18,3.4,4.6,slate);
 var bell=cy(g,0,35.2,0,1.7,1.9,amber,16,.7);
 bx(g,0,37.75,0,6.4,.5,6.4,darkStone);
 var spire=cy(g,0,42.2,0,.35,8.6,slate,4,5.9);
 spire.rotation.y=Math.PI/4;
 cy(g,0,47.2,0,.16,2,iron,8);
 S.lampMat=mat("r84c_lamp","#e8a08a","#000000");
 bx(g,0,48.45,0,.58,.58,.58,S.lampMat);
 segment(g,[-1.1,47.7,0],[1.1,47.7,0],.06,iron);
 bx(g,.85,47.95,0,.75,.42,.05,amber);
 /* side hall and yard dressing */
 bx(g,8.6,2.1,2.6,7.6,4.2,5.4,cream,.25);
 var hallRoof=bx(g,8.6,4.45,2.6,8.2,.22,6,rust,.25);
 hallRoof.rotation.x=.09;
 bx(g,8.6,1.55,5.38,1.25,2.7,.14,iron,.25);
 for(var wi=0;wi<4;wi++)
  bx(g,5.9+wi*1.8,2.7,5.32,.85,1.25,.1,
   wi%2?amber:slate,.25);
 bx(g,-8.4,1.25,-3.2,4.6,2.5,3.2,olive,-.35);
 bx(g,-8.4,2.65,-3.2,5,.18,3.6,slate,-.35);
 segment(g,[0,46.8,0],[30,1,18],.05,iron);
 segment(g,[0,46.8,0],[-28,1,20],.05,iron);
 g.position.set(188,0,126);g.rotation.y=-.6;
 finish(g);S.tower=g;
 S.towerParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r84kit",scene);
 g.parent=truck;
 var steel=mat("r84t_steel","#454e4a"),
  iron=mat("r84t_iron","#2e3436"),
  olive=mat("r84t_olive","#596348"),
  amber=mat("r84t_amber","#d58b45"),
  cream=mat("r84t_cream","#ddd6c2"),
  slate=mat("r84t_slate","#3d5a63"),
  rust=mat("r84t_rust","#9a4a32");
 /* ch2: cab steps, grab handles, mirror guards */
 var st2=stageNode(g,"r84kit_ch2");
 [-1,1].forEach(function(side){
  bx(st2,side*1.22,.48,1.05,.42,.12,1.35,iron);
  bx(st2,side*1.22,.78,1.05,.36,.1,1.15,steel);
  [-.45,.45].forEach(function(off){
   segment(st2,[side*1.05,.35,1.05+off],
    [side*1.34,.52,1.05+off],.045,iron);});
  segment(st2,[side*1.08,1.35,.45],
   [side*1.28,2.05,.45],.045,steel);
  segment(st2,[side*1.28,2.05,.45],
   [side*1.28,2.05,1.15],.045,steel);
  segment(st2,[side*1.02,2.15,1.55],
   [side*1.42,2.3,1.72],.05,iron);
  bx(st2,side*1.48,2.18,1.76,.09,.52,.34,iron);
  bx(st2,side*1.53,2.18,1.76,.035,.42,.26,slate);
  bx(st2,side*1.18,1.05,1.92,.3,.72,.08,rust);});
 bx(st2,0,2.62,1.62,1.9,.1,.42,olive);
 S.kitStages[2]=st2;
 /* ch5: rear work-lamp mast, air hose, tyre board */
 var st5=stageNode(g,"r84kit_ch5");
 segment(st5,[-.95,1.45,-2.35],[-.95,3.55,-2.35],
  .06,iron);
 segment(st5,[-.95,3.55,-2.35],[-.35,3.55,-2.35],
  .05,iron);
 S.kitBeaconMat=mat("r84t_lamp","#f2d49a","#000000");
 bx(st5,-.28,3.42,-2.42,.52,.42,.22,S.kitBeaconMat);
 bx(st5,-.28,3.68,-2.42,.62,.1,.3,iron);
 var hose=tor(st5,.82,1.55,-2.58,.72,.075,amber);
 var hose2=tor(st5,.82,1.55,-2.66,.56,.065,rust);
 bx(st5,.82,2.05,-2.58,.16,.3,.12,iron);
 segment(st5,[.82,1.15,-2.62],[.45,.55,-2.72],
  .04,amber);
 bx(st5,.18,1.05,-2.66,.72,.95,.07,cream);
 [-.18,.12].forEach(function(off,i){
  bx(st5,.18+off,1.18,-2.71,.16,.5,.035,
   i?rust:slate);});
 bx(st5,.18,.72,-2.71,.48,.14,.035,iron);
 [-.75,.75].forEach(function(x){
  bx(st5,x,.48,-2.7,.34,.22,.1,amber);});
 S.kitStages[5]=st5;
 finish(g);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,steps:false,lamp:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[2])S.kitStages[2].setEnabled(chapter>=2);
 if(S.kitStages[5])S.kitStages[5].setEnabled(chapter>=5);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  steps:chapter>=2,lamp:chapter>=5,chapter:chapter};}
var POWERED={flood:4,medbay:5,turret_mg:6,
 turret_sg:6,turret_flame:5,turret_shock:10,
 turret_sniper:8};
function powerReadout(type,use,cap){
 var need=POWERED[type];
 if(!need)return null;
 use=Math.max(0,Number(use)||0);
 cap=Math.max(0,Number(cap)||0);
 var headroom=cap-use-need;
 var band=cap<=0?"no-generator":
  headroom<0?"overload":headroom<=4?"tight":"ok";
 var text=band==="no-generator"?
  "power budget · uses "+need+
   ", build a generator before this can run":
  band==="overload"?
  "power budget · uses "+need+", only "+
   Math.max(0,cap-use)+" spare, this overloads the grid":
  band==="tight"?
  "power budget · uses "+need+", "+headroom+
   " spare after this, little room to grow":
  "power budget · uses "+need+", "+headroom+
   " spare after this";
 return {band:band,need:need,headroom:headroom,
  text:text};}
function powerEl(){
 var el=document.getElementById("r84power");
 if(!el){el=document.createElement("div");
  el.id="r84power";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(642px,calc(100vh - 164px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function powerTick(){
 var el=powerEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.power&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=powerReadout(ghost.type,G.powerUse,G.powerCap);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="ok"?"#8da77c":
  r.band==="tight"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Power budget</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastPowerHTML){
  el.innerHTML=html;S.lastPowerHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-18,PL.z-58);
  var cy2=dy>130;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.tower){var dt=Math.hypot(PL.x-188,PL.z-126);
  var ct=dt>300;if(ct!==S.towerCulled){
   S.towerCulled=ct;S.tower.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.72,.58,.3):
  new BABYLON.Color3(0,0,0);
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.62,.5,.24):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.75,.58,.28):
  new BABYLON.Color3(0,0,0);
 if(S.clockMat)S.clockMat.emissiveColor=
  dark&&S.beacon?
  new BABYLON.Color3(.62,.5,.3):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitBeaconMat)S.kitBeaconMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=5?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);
 if(S.hourHand&&S.minHand&&window.G){
  var frac=clamp(1-(G.phaseT||0)/
   Math.max(1,G.phaseLen||300),0,1);
  var base=G.phase==="day"?6:
   G.phase==="dusk"?17.5:20;
  var hour=base+frac*(G.phase==="day"?11:
   G.phase==="dusk"?2.5:10);
  S.hourHand.rotation.z=-(hour%12)/12*Math.PI*2;
  S.minHand.rotation.z=-(hour%1)*Math.PI*2;}}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-18,PL.z-58);
 if(d<16&&now-S.lastSoundAt>26000){
  S.lastSoundAt=now;
  playSample("paper2",clamp(.3-d*.014,.05,.3));}
 var dt=Math.hypot(PL.x-188,PL.z-126);
 if(dt<60&&now-S.lastTowerAt>32000){
  S.lastTowerAt=now;
  playSample("wind",clamp(.3-dt*.003,.05,.3));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)powerTick();}catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF83&&
      DF83.state().ready))return;
 S.ready=true;
 buildYard();buildTower();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.tower)buildTower();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF84B={refreshYard:refreshYard,
 noticesFor:noticesFor,refreshKit:refreshKit,
 powerReadout:powerReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","power","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,noticesOn:S.noticesOn,
  yardCulled:S.yardCulled,tower:!!S.tower,
  towerParts:S.towerParts,towerCulled:S.towerCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 84 wiring: panel section, R84 save trailer, proof. */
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
function aState(){try{return window.DF84A?DF84A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF84B?DF84B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~"];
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
 var finalOk=false,tail=code.split("~R84~");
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
 return "<div id='"+idPrefix+"84' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>WHISPER BUDGET · PRINT YARD "+
  "· CLOCK TOWER · ROUND 84</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Whisper budget "+(a.budget?"ON":"OFF")+
  " · "+(a.dims||0)+" extra plates held back, "+
  (a.visible||0)+" visible now<br>"+
  "Session checkpoint "+(a.checkpoint?"ON":"OFF")+
  " · "+(a.checkpointSaves||0)+" saved"+
  (a.checkpointPending?", one pending":"")+"<br>"+
  "Laptop display fit · "+
  esc(a.lastFitText||"not applied yet")+
  " ("+(a.fitRuns||0)+" applies)<br>"+
  "Print yard chapter "+Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.noticesOn||0)+
  "/8 notices pinned (caps)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Clock tower south-east horizon · "+
  (b.towerParts||0)+" parts, lit face "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, cab steps at chapter 2, work lamp "+
  "at 5, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Power-budget whisper "+(a.power?"ON":"OFF")+
  " while placing powered builds<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r84='budget'>Whisper budget "+
  (a.budget?"off":"on")+"</button>"+
  "<button data-r84='checkpoint'>Session checkpoint "+
  (a.checkpoint?"off":"on")+"</button>"+
  "<button data-r84='applyFit'>Fit this laptop</button>"+
  "<button data-r84='sounds'>Press-yard sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r84='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r84='power'>Power whisper "+
  (a.power?"off":"on")+"</button>"+
  "<button data-r84='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r84='copyreport'>Copy round 84 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r84]").forEach(
  function(btn){var act=btn.getAttribute("data-r84");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="applyFit"){
     if(window.DF84A)DF84A.applyFit();return;}
    if(act==="copyreport"){
     if(window.DF84A)DF84A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF84A)DF84A.setPrefs(next);
    if(window.DF84B)DF84B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"84"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"84");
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
 return {v:1,budget:!!a.budget,
  checkpoint:!!a.checkpoint,sounds:!!a.sounds,
  beacon:!!a.beacon,power:!!a.power,
  kitOn:!!a.kitOn,dims:a.dims||0,
  checkpointSaves:a.checkpointSaves||0,
  fitRuns:a.fitRuns||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF84A)DF84A.setPrefs(data);
 if(window.DF84B)DF84B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF83&&DF83.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R84~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R84~");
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
     "the Round 84 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF83&&
      DF83.state().ready&&window.DF84A&&window.DF84B&&
      DF84B.state().ready))return;
 S.ready=true;
 if(window.DF84A)DF84A.css();
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF84A)DF84A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest84/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("whisper-budget",function(){
  var c=DF84A.chooseWhispers(
   ["r71pack","r76breach","r83ret","r68afford"],2);
  var one=DF84A.chooseWhispers(
   ["r71pack","r52danger","r83ret"],1);
  var none=DF84A.chooseWhispers([],2);
  return c.keep[0]==="r76breach"&&
   c.keep[1]==="r83ret"&&c.dim.length===2&&
   one.keep[0]==="r52danger"&&one.dim.length===2&&
   !none.keep.length?
   "urgent breach and return plates kept, "+
   "pack and affordability held back; opening keeps one":
   false;});
 step("session-checkpoint",function(){
  var loot=DF84A.checkpointDecision(2,7,0,1,true,false,false);
  var build=DF84A.checkpointDecision(0,2,1,4,true,false,false);
  var busy=DF84A.checkpointDecision(0,9,0,0,true,false,true);
  var below=DF84A.checkpointDecision(0,4,0,2,true,false,false);
  return loot.save&&loot.reason==="loot haul"&&
   build.save&&build.reason==="building spree"&&
   !busy.save&&busy.postpone&&!below.save?
   "five-loot haul and three-build spree save, "+
   "busy postpones, below threshold stays quiet":false;});
 step("laptop-display-fit",function(){
  var retina=DF84A.fitReadout(1920,1080,2,8,16);
  var standard=DF84A.fitReadout(1366,768,1,4,8);
  var small=DF84A.fitReadout(1024,600,1,4,8);
  var none=DF84A.fitReadout(0,0,1,4,8);
  return retina.quality==="low"&&
   standard.quality==="med"&&small.quality==="low"&&
   !none.ok?retina.text+" | "+standard.text:false;});
 step("print-yard",function(){
  var f1=DF84B.refreshYard(0,1);
  var f3=DF84B.refreshYard(32,3);
  var f5=DF84B.refreshYard(95,5);
  DF84B.refreshYard();
  var b=DF84B.state();
  return b.yard&&b.yardParts>=70&&
   f1.notices===0&&f3.notices===6&&f5.notices===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   b.yardParts+" parts, notices track caps 0/6/8, "+
   "chapters 2-5 add visible stages":false;});
 step("clock-tower",function(){
  var b=DF84B.state();
  return b.tower&&b.towerParts>=70?
   b.towerParts+" parts south-east horizon, stone "+
   "shaft, lit clock face, belfry, spire, side hall":
   false;});
 step("truck-kit",function(){
  var t1=DF84B.refreshKit(1);
  var t2=DF84B.refreshKit(2);
  var t5=DF84B.refreshKit(5);
  DF84B.refreshKit();
  var b=DF84B.state();
  return b.kit&&b.kitParts>=30&&
   !t1.steps&&t2.steps&&!t2.lamp&&t5.lamp&&
   t5.parts>t2.parts&&t2.parts>t1.parts?
   b.kitParts+" parts on the truck; cab steps and "+
   "mirror guards at chapter 2, work lamp at 5":false;});
 step("power-whisper",function(){
  var none=DF84B.powerReadout("turret_mg",0,0);
  var over=DF84B.powerReadout("turret_shock",24,30);
  var tight=DF84B.powerReadout("flood",22,30);
  var okR=DF84B.powerReadout("flood",0,30);
  var wall=DF84B.powerReadout("wall",0,0);
  return none.band==="no-generator"&&
   over.band==="overload"&&over.headroom===-4&&
   tight.band==="tight"&&tight.headroom===4&&
   okR.band==="ok"&&wall===null?
   none.text+" | "+over.text+
   "; silent for unpowered builds":false;});
 step("export-chain-r84",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R84 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r84proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 84 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 84\n"+JSON.stringify(DF84.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF84={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,budget:a.budget,
   dims:a.dims,visible:a.visible,
   checkpointSaves:a.checkpointSaves,
   checkpointPending:a.checkpointPending,
   fitRuns:a.fitRuns,lastFitText:a.lastFitText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,noticesOn:b.noticesOn,
   yardCulled:b.yardCulled,tower:b.tower,
   towerParts:b.towerParts,towerCulled:b.towerCulled,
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
/* Round 85: first-run opening plate, homecoming
   checkpoint autosave, laptop frame governor. DF85A. */
(function(){
"use strict";
var S={ready:false,errors:0,opening:true,
 homecoming:true,governor:true,sounds:true,
 beacon:true,foundation:true,kitOn:true,
 homeSaves:0,governorSteps:0,openingDone:0,
 runStartAt:0,away:false,pendingAt:0,
 lastHomeAt:0,frames:[],lastFrameAt:0,
 governorReadyAt:0,lastGovernorText:"",
 openingVisible:false};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r85")||"null");
 if(p){["opening","homecoming","governor","sounds",
  "beacon","foundation","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["homeSaves","governorSteps","openingDone"].forEach(
   function(k){if(typeof p[k]==="number")S[k]=p[k]});}}
catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
function storePrefs(){try{localStorage.setItem(
 "deadfrequency.r85",JSON.stringify({
  opening:S.opening,homecoming:S.homecoming,
  governor:S.governor,sounds:S.sounds,
  beacon:S.beacon,foundation:S.foundation,
  kitOn:S.kitOn,homeSaves:S.homeSaves,
  governorSteps:S.governorSteps,
  openingDone:S.openingDone}))}catch(e){}}
function refreshSections(){try{if(window.DF85&&
 DF85.refreshSections)DF85.refreshSections()}catch(e){}}
/* ===== first-run opening plate: one step at a time ===== */
function openingDecision(day,loot,built,elapsedSec,
 playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day!==1)return {show:false,reason:"past day one"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 if(elapsedSec>240)
  return {show:false,reason:"opening window over"};
 if((loot||0)<1)return {show:true,step:1,
  title:"First light",
  text:"Loot one building. Follow the compass, "+
   "keep the safehouse behind you."};
 if((built||0)<1)return {show:true,step:2,
  title:"Before dusk",
  text:"Back home, place one wall or gate. "+
   "The core has to survive the night."};
 return {show:false,done:true,
  reason:"looted and built"};}
function openingEl(){
 var el=document.getElementById("r85open");
 if(!el){el=document.createElement("div");
  el.id="r85open";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:176px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .3s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.9);"+
   "border:1px solid rgba(213,139,69,.55);"+
   "border-left:3px solid #d58b45;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function openingTick(){
 var el=openingEl();
 if(!(window.G&&G.playing)){el.style.opacity="0";
  S.openingVisible=false;return;}
 if(!S.runStartAt)S.runStartAt=Date.now();
 var elapsed=(Date.now()-S.runStartAt)/1000;
 var d=openingDecision(G.day,G.lootCount||0,
  G.builtCount||0,elapsed,true,
  !!(G.sheetOpen||G.modalOpen));
 if(!S.opening||!d.show){
  if(d.done&&S.openingVisible){
   S.openingDone++;storePrefs();
   playSample("ui-switch13",.25);}
  el.style.opacity="0";S.openingVisible=false;return;}
 var html="<b style='color:#d58b45;letter-spacing:.14em;"+
  "text-transform:uppercase;font-family:"+
  "'Barlow Condensed',sans-serif;font-size:13px'>"+
  esc(d.title)+" &middot; step "+d.step+" of 2</b><br>"+
  esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 el.style.opacity=".96";S.openingVisible=true;}
/* ===== homecoming checkpoint: back from a long run ===== */
function homecomingDecision(dist,wasAway,playing,
 suspended,busy,cooldownLeft){
 dist=Math.max(0,Number(dist)||0);
 if(!playing)return {save:false,away:wasAway,
  reason:"not in a run"};
 if(dist>55)return {save:false,away:true,
  reason:"out on a run"};
 if(dist>=16)return {save:false,away:wasAway,
  reason:"still travelling"};
 if(!wasAway)return {save:false,away:false,
  reason:"never left"};
 if(suspended)return {save:false,away:true,
  postpone:true,
  reason:"homecoming postponed, autosave suspended"};
 if(busy)return {save:false,away:true,postpone:true,
  reason:"homecoming postponed, sheet or modal open"};
 if(cooldownLeft>0)return {save:false,away:true,
  postpone:true,reason:"homecoming cooling down"};
 return {save:true,away:false,reason:"homecoming"};}
function homecomingTick(){
 if(!(window.G&&G.playing&&window.PL))return;
 var dist=Math.hypot(PL.x,PL.z);
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var cooldown=S.lastHomeAt?
  Math.max(0,90000-(now-S.lastHomeAt)):0;
 var d=homecomingDecision(dist,S.away,true,
  suspended,busy,cooldown);
 S.away=d.away;
 if(!S.homecoming){S.pendingAt=0;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+1500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=homecomingDecision(dist,true,true,
   suspended,busy,cooldown);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("homecoming")!==false)}catch(e){}
   if(ok){S.homeSaves++;S.lastHomeAt=now;
    S.away=false;S.pendingAt=0;
    playSample("door1",.2);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop frame governor: step quality down only ===== */
function percentile(sorted,q){
 if(!sorted.length)return 0;
 var i=Math.min(sorted.length-1,
  Math.floor(q*sorted.length));
 return sorted[i];}
function governorDecision(samples,quality){
 var list=(Array.isArray(samples)?samples:[])
  .filter(function(n){return n>0&&n<250})
  .slice().sort(function(a,b){return a-b});
 if(list.length<60)return {step:false,
  reason:"not enough frames sampled",
  frames:list.length};
 var median=percentile(list,.5);
 var p95=percentile(list,.95);
 var slow=median>20&&p95>26;
 var to=quality==="high"?"med":
  quality==="med"?"low":null;
 return {step:!!(slow&&to),slow:slow,to:to,
  frames:list.length,
  median:Math.round(median*10)/10,
  p95:Math.round(p95*10)/10,
  text:"frame pace · median "+
   (Math.round(median*10)/10)+"ms, p95 "+
   (Math.round(p95*10)/10)+"ms over "+
   list.length+" frames"};}
function applyGovernorStep(to,decision){
 if(window.G)G.quality=to;
 ["qualSel","setQual"].forEach(function(id){
  var el=document.getElementById(id);
  if(el)el.value=to;});
 try{if(typeof aN==="function")aN()}catch(e){}
 S.governorSteps++;S.frames=[];
 S.governorReadyAt=Date.now()+90000;
 S.lastGovernorText=decision.text+
  " · stepped down to "+to;
 storePrefs();playSample("ui-switch7",.3);
 if(window.toast)toast(
  "<b>Laptop governor.</b><br>"+
  esc(decision.text)+". Quality stepped down to "+
  esc(to)+" to hold the frame rate.",6400);
 refreshSections();}
function governorCheck(force){
 var quality=window.G?G.quality:"med";
 var d=governorDecision(S.frames,quality);
 S.lastGovernorText=d.text||d.reason;
 if(d.step&&(force||Date.now()>=S.governorReadyAt))
  applyGovernorStep(d.to,d);
 else if(force&&window.toast)toast(
  "<b>Frame pace checked.</b><br>"+
  esc(d.step?"Holding quality for now.":
   d.slow?"Already at low quality.":
   (d.text||d.reason)+". This laptop is keeping up."),
  5200);
 return d;}
function frameLoop(now){
 requestAnimationFrame(frameLoop);
 if(document.hidden){S.lastFrameAt=0;return;}
 if(S.lastFrameAt&&window.G&&G.playing&&
    !G.sheetOpen&&!G.modalOpen){
  var delta=now-S.lastFrameAt;
  if(delta>0&&delta<250){
   S.frames.push(delta);
   if(S.frames.length>240)S.frames.shift();}}
 S.lastFrameAt=now;
 if(S.governor&&S.frames.length>=180&&
    Date.now()>=S.governorReadyAt&&
    window.G&&G.playing)governorCheck(false);}
function copyReport(){
 var a=window.DF85A?DF85A.state():{};
 var b=window.DF85B?DF85B.state():{};
 var text="Dead Frequency round 85 report\n"+
  "Opening plate "+(a.opening?"on":"off")+
  ", finished "+(a.openingDone||0)+" times\n"+
  "Homecoming checkpoints saved: "+
  (a.homeSaves||0)+"\n"+
  "Laptop frame governor "+(a.governor?"on":"off")+
  ", "+(a.governorSteps||0)+" quality step-downs"+
  (a.lastGovernorText?" ("+a.lastGovernorText+")":"")+
  "\nTool library chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.toolsOn||0)+
  "/8 tools on the pegboard (components)\n"+
  "Radio dish parts: "+(b.dishParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", side lockers at chapter 3, roof basket at 6\n"+
  "Foundation whisper while placing walls and gates\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 85 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){
 if(window.G&&G.playing&&!S.governorReadyAt)
  S.governorReadyAt=Date.now()+30000;
 openingTick();homecomingTick();}
window.DF85A={openingDecision:openingDecision,
 homecomingDecision:homecomingDecision,
 governorDecision:governorDecision,
 governorCheck:governorCheck,copyReport:copyReport,
 tick:tick,
 setPrefs:function(p){if(!p)return;
  ["opening","homecoming","governor","sounds",
   "beacon","foundation","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["homeSaves","governorSteps","openingDone"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.opening){var el=document.getElementById(
   "r85open");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {opening:S.opening,
  homecoming:S.homecoming,governor:S.governor,
  sounds:S.sounds,beacon:S.beacon,
  foundation:S.foundation,kitOn:S.kitOn,
  openingVisible:S.openingVisible,
  openingDone:S.openingDone,away:S.away,
  homeSaves:S.homeSaves,
  homePending:!!S.pendingAt,
  governorSteps:S.governorSteps,
  framesSampled:S.frames.length,
  lastGovernorText:S.lastGovernorText||null,
  errors:S.errors};}};
requestAnimationFrame(frameLoop);
})();
;
/* Round 85 continued: tool library, radio dish,
   truck locker/basket kit, foundation whisper. DF85B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 foundation:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,tools:[],toolsOn:-1,
 signMat:null,gaugeMat:null,yardCulled:false,
 dish:null,dishNode:null,dishParts:0,lampMat:null,
 dishCulled:false,kit:null,kitParts:0,kitStages:{},
 kitChapter:-1,kitBeaconMat:null,lastFoundHTML:"",
 lastSoundAt:0,lastDishAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r85")||"null");
 if(p)["sounds","beacon","foundation","kitOn"]
  .forEach(function(k){
   if(p[k]===false)S[k]=false});}catch(e){}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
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
 var b=BABYLON.MeshBuilder.CreateBox("r85bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r85cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r85tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g){g.getChildMeshes().forEach(function(m){
 m.isPickable=false;
 try{m.computeWorldMatrix(true);
  m.refreshBoundingInfo()}catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function tool(parent,x,y,z,kind,steel,iron,amber,wood){
 var n=stageNode(parent,"r85tool");
 n.position.set(x,y,z);
 if(kind===0){ /* wrench */
  bx(n,0,-.18,0,.11,.62,.05,steel);
  var ring=tor(n,0,.28,0,.3,.07,steel);}
 else if(kind===1){ /* hammer */
  bx(n,0,-.2,0,.09,.66,.06,wood);
  bx(n,0,.2,0,.42,.16,.12,iron);}
 else if(kind===2){ /* saw */
  bx(n,.05,0,0,.14,.78,.035,steel,0,.12);
  bx(n,-.16,-.34,0,.2,.26,.08,wood);}
 else if(kind===3){ /* drill */
  bx(n,0,.08,0,.16,.5,.14,amber);
  cy(n,0,-.34,0,.07,.34,iron,8);
  bx(n,.16,.24,0,.2,.1,.08,iron);}
 else if(kind===4){ /* level */
  bx(n,0,0,0,.13,.82,.06,amber);
  bx(n,0,.18,.045,.07,.16,.02,steel);
  bx(n,0,-.18,.045,.07,.16,.02,steel);}
 else if(kind===5){ /* pliers */
  segment(n,[-.12,-.4,0],[.05,.3,0],.07,steel);
  segment(n,[.12,-.4,0],[-.05,.3,0],.07,steel);
  cy(n,0,.02,0,.12,.07,iron,10).rotation.x=Math.PI/2;}
 else if(kind===6){ /* square */
  bx(n,-.14,0,0,.1,.8,.04,steel);
  bx(n,.08,-.35,0,.54,.1,.04,steel);}
 else{ /* pry bar */
  bx(n,0,-.05,0,.09,.78,.05,iron,0,.08);
  bx(n,.1,.36,0,.24,.09,.05,iron,0,-.5);}
 bx(n,0,.52,-.03,.05,.12,.05,iron);
 return n;}
function toolsFor(comp){var n=Number(comp)||0;
 return n>=40?8:n>=30?7:n>=22?6:n>=15?5:
  n>=9?4:n>=5?3:n>=2?2:n>=1?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r85yard",scene);
 var wood=mat("r85y_wood","#7a5c3a"),
  darkWood=mat("r85y_dwood","#54402a"),
  steel=mat("r85y_steel","#6a7370"),
  iron=mat("r85y_iron","#2e3436"),
  olive=mat("r85y_olive","#596348"),
  cream=mat("r85y_cream","#ddd6c2"),
  amber=mat("r85y_amber","#d58b45"),
  canvas=mat("r85y_canvas","#8a7f63"),
  slate=mat("r85y_slate","#3d5a63"),
  rust=mat("r85y_rust","#9a4a32");
 bx(g,0,.07,0,15,.14,10,mat("r85y_gravel","#565a54"));
 /* ch1: pegboard wall, benches, tool silhouettes */
 bx(g,-2.8,1.9,-3.6,8.6,3.8,.3,slate);
 bx(g,-2.8,3.95,-3.6,9,.22,.6,iron);
 bx(g,-2.8,3.25,-3.42,4.4,.6,.06,cream);
 bx(g,-2.8,3.25,-3.38,2.6,.28,.04,iron);
 for(var px=0;px<9;px++)for(var py=0;py<3;py++)
  bx(g,-6.2+px*.85,.95+py*.62,-3.43,.07,.07,.04,iron);
 S.tools=[];
 for(var ti=0;ti<8;ti++)
  S.tools.push(tool(g,-5.9+ti*.92,1.85,-3.36,
   ti,steel,iron,amber,wood));
 bx(g,-2.8,.55,-2.5,7.6,.18,1.3,wood);
 [-6,-2.8,.4].forEach(function(x){
  bx(g,x,.28,-2.9,.16,.56,.16,darkWood);
  bx(g,x,.28,-2.1,.16,.56,.16,darkWood);});
 for(var bi=0;bi<5;bi++)
  bx(g,-5.6+bi*1.4,.82,-2.5,.9,.36,.8,
   bi%2?olive:rust,bi*.09);
 bx(g,4.6,1.1,-3.2,3.2,2.2,1.6,olive);
 var shedRoof=bx(g,4.6,2.35,-3.2,3.6,.16,2,iron);
 shedRoof.rotation.x=.1;
 bx(g,4.6,1.05,-2.36,1.1,1.9,.08,darkWood);
 for(var ci=0;ci<4;ci++){
  cy(g,5.9,.5,1.8-ci*1.05,.72,1,ci%2?steel:rust,14);
  var hoop=tor(g,5.9,.78,1.8-ci*1.05,.74,.04,iron);
  hoop.rotation.x=Math.PI/2;}
 for(var si=0;si<4;si++)
  bx(g,-5.8+si*1.3,.35+si*.07,3.2,1.1,
   .7+si*.14,.85,si%2?canvas:wood,si*.14);
 bx(g,2.6,.75,3.4,3.4,1.5,1.1,wood);
 for(var gi=0;gi<5;gi++)
  bx(g,1.35+gi*.62,1.66,3.4,.44,.3,.7,
   gi%2?steel:amber,gi*.2);
 /* ch2: canopy, second bench, ladder, vice row */
 var st2=stageNode(g,"r85yard_ch2");
 [[-6.8,4.2],[6.8,4.2],[-6.8,-.6],[6.8,-.6]]
  .forEach(function(p){
   cy(st2,p[0],1.9,p[1],.15,3.8,darkWood,10);});
 var canopy=bx(st2,0,3.95,1.8,14.4,.14,5.6,canvas);
 canopy.rotation.x=.07;
 bx(st2,4.9,.55,2.6,3.6,.18,1.25,wood);
 [3.4,6.4].forEach(function(x){
  bx(st2,x,.28,2.6,.16,.56,1.05,darkWood);});
 for(var vi=0;vi<3;vi++){
  bx(st2,3.9+vi*1.05,.88,2.6,.5,.42,.5,iron);
  segment(st2,[3.9+vi*1.05,1.05,2.3],
   [3.9+vi*1.05,1.05,2.9],.05,steel);}
 segment(st2,[-6.9,0,1.2],[-6.2,3.4,1.2],.07,wood);
 segment(st2,[-6.9,0,2],[-6.2,3.4,2],.07,wood);
 for(var ri=0;ri<6;ri++)
  segment(st2,[-6.86+ri*.11,.5+ri*.48,1.2],
   [-6.86+ri*.11,.5+ri*.48,2],.05,wood);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, component gauge */
 var st3=stageNode(g,"r85yard_ch3");
 bx(st3,7,2.5,4.2,.16,5,.16,darkWood);
 S.signMat=mat("r85y_sign","#e8d9b0","#000000");
 bx(st3,7,4.55,4.2,2.9,1.05,.1,S.signMat);
 bx(st3,7,4.55,4.28,2,.55,.04,iron);
 bx(st3,7,5.16,4.2,3.1,.12,.2,iron);
 [[-7,4.3],[7,-4.3]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,1.8,1.15,-4.35,3.2,2.3,.12,slate);
 S.gaugeMat=mat("r85y_gauge","#d4b96a","#000000");
 for(var gj=0;gj<4;gj++)
  bx(st3,1.8,1.85-gj*.42,-4.27,2.5-gj*.3,.2,.04,
   S.gaugeMat);
 segment(st3,[7,4.9,4.2],[-7,3.9,4.3],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,5.2-li*2.05,4.62-li*.14,4.26,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: sharpening station, parts bins, hoist frame */
 var st4=stageNode(g,"r85yard_ch4");
 bx(st4,-5.6,.6,.6,2.6,1.2,1.3,rust);
 var wheel=cy(st4,-5.6,1.55,.6,1.15,.18,steel,20);
 wheel.rotation.z=Math.PI/2;
 bx(st4,-5.6,1.55,.6,.16,.5,1.5,iron);
 segment(st4,[-6.2,1.2,.6],[-5.6,1.55,.6],.06,iron);
 for(var bn=0;bn<6;bn++)
  bx(st4,5.9,0.45+(bn%3)*.85,-1.4+
   Math.floor(bn/3)*1.15,1.5,.75,.95,
   bn%2?olive:amber,bn*.06);
 [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]
  .forEach(function(p){segment(st4,
   [-.6+p[0],0,4.1+p[1]*.4],[-.6,4.6,4.1],.07,iron);});
 segment(st4,[-2.2,4.6,4.1],[1,4.6,4.1],.08,iron);
 segment(st4,[-.6,4.6,4.1],[-.6,3.1,4.1],.035,steel);
 bx(st4,-.6,2.9,4.1,.34,.4,.24,iron);
 bx(st4,-.6,2.35,4.1,.9,.7,.7,wood);
 S.yardStages[4]=st4;
 /* ch5: beacon mast, tool tower, banner line */
 var st5=stageNode(g,"r85yard_ch5");
 bx(st5,7,3.1,-4.4,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r85y_beacon","#d4b96a","#000000");
 bx(st5,7,6.55,-4.4,.55,.7,.55,S.beaconMat);
 bx(st5,7,7,-4.4,.72,.14,.72,iron);
 [[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]].forEach(
  function(p){segment(st5,
   [-6.4+p[0],0,-4+p[1]],[-6.4,5.2,-4],.07,iron);});
 bx(st5,-6.4,3.2,-4,1.8,2.4,.12,darkWood);
 for(var pi=0;pi<6;pi++)
  bx(st5,-6.95+(pi%3)*.55,3.85-Math.floor(pi/3)*1,
   -3.92,.42,.62,.035,pi%2?cream:amber);
 segment(st5,[-6.4,5.2,-4],[7,6.2,-4.4],.03,iron);
 for(var fi=0;fi<6;fi++)
  bx(st5,-4.4+fi*2,5.35+fi*.15,-4.1,
   .5,.66,.035,fi%2?rust:canvas,fi*.1);
 S.yardStages[5]=st5;
 g.position.set(66,0,-32);g.rotation.y=-.4;
 finish(g);S.yard=g;refreshYard();}
function refreshYard(forceComp,forceChapter){
 if(!S.yard)return {parts:0,tools:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var comp=forceComp!=null?forceComp:resNow("comp");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var tools=toolsFor(comp);
 S.tools.forEach(function(t,i){
  t.setEnabled(i<tools)});
 S.yardChapter=chapter;S.toolsOn=tools;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,tools:tools,
  chapter:chapter};}
function buildDish(){
 if(S.dish||!window.scene)return;
 var g=new BABYLON.TransformNode("r85dish",scene);
 var concrete=mat("r85d_conc","#8b8d84"),
  darkConc=mat("r85d_dconc","#5c6058"),
  cream=mat("r85d_cream","#cfd2c4"),
  rust=mat("r85d_rust","#9a4a32"),
  iron=mat("r85d_iron","#2e3436"),
  slate=mat("r85d_slate","#3d5a63"),
  olive=mat("r85d_olive","#596348"),
  amber=mat("r85d_amber","#d58b45"),
  rock=mat("r85d_rock","#4c4f4a");
 for(var ri=0;ri<10;ri++){
  var a=ri/10*Math.PI*2;
  bx(g,Math.cos(a)*13,.55,Math.sin(a)*13,
   3.8,1.5,2.8,rock,a,ri%3*.05);}
 cy(g,0,.7,0,19,1.4,darkConc,20,16);
 cy(g,0,3.4,0,7.5,5.4,concrete,16,9);
 cy(g,0,6.4,0,8.6,.8,darkConc,16);
 for(var lv=0;lv<4;lv++)
  bx(g,0,1.8+lv*1.35,4.28-lv*.18,.9,1,.1,
   lv%2?amber:slate);
 bx(g,0,1.6,4.55,1.6,3,.16,iron);
 /* rotating dish assembly */
 var node=stageNode(g,"r85dishnode");
 node.position.set(0,8.6,0);
 bx(node,0,-1.4,0,3.4,2.6,3.4,slate);
 cy(node,0,-.1,0,3,.7,iron,14);
 var dish=BABYLON.MeshBuilder.CreateSphere("r85bowl",
  {diameter:17,segments:24,slice:.32},scene);
 dish.position.set(0,2.6,-1.2);
 dish.rotation.x=Math.PI*.72;
 dish.material=cream;dish.parent=node;
 dish.isPickable=false;
 var rim=tor(node,0,5.15,2.55,13.6,.22,rust);
 rim.rotation.x=.88;
 for(var sp=0;sp<6;sp++){
  var sa=sp/6*Math.PI*2;
  segment(node,[0,5.6,4.6],
   [Math.cos(sa)*6.4,5.15+Math.sin(sa)*4.4,
    2.55+Math.sin(sa)*2.6],.09,iron);}
 segment(node,[0,3.4,.6],[0,5.6,4.6],.16,iron);
 bx(node,0,5.6,4.6,.85,.85,.85,amber);
 bx(node,0,5.6,5.25,.4,.4,.5,iron);
 bx(node,0,.4,-3.4,2.6,2.2,1.6,darkConc);
 segment(node,[-1.8,-.4,-2.6],[0,2.6,-1.2],.12,iron);
 segment(node,[1.8,-.4,-2.6],[0,2.6,-1.2],.12,iron);
 S.dishNode=node;
 /* control hut, mast, fence, crates */
 bx(g,10.5,2.1,5.5,7.6,4.2,5.4,cream,.3);
 var hutRoof=bx(g,10.5,4.45,5.5,8.2,.22,6,rust,.3);
 hutRoof.rotation.x=.09;
 bx(g,10.5,1.55,8.28,1.25,2.7,.14,iron,.3);
 for(var wi=0;wi<4;wi++)
  bx(g,7.8+wi*1.8,2.7,8.22,.85,1.25,.1,
   wi%2?amber:slate,.3);
 bx(g,-10,1.5,-4,5.2,3,3.6,olive,-.4);
 bx(g,-10,3.18,-4,5.6,.18,4,slate,-.4);
 cy(g,-13.5,7,7,.18,14,iron,8);
 segment(g,[-13.5,12.6,7],[-15.4,12.6,7],.06,iron);
 segment(g,[-13.5,12.6,7],[-11.6,12.6,7],.06,iron);
 S.lampMat=mat("r85d_lamp","#e8a08a","#000000");
 bx(g,-13.5,14.35,7,.55,.55,.55,S.lampMat);
 segment(g,[-13.5,13.6,7],[-26,1,20],.04,iron);
 segment(g,[-13.5,13.6,7],[-2,1,24],.04,iron);
 for(var fi=0;fi<12;fi++){
  var fa=fi/12*Math.PI*2;
  bx(g,Math.cos(fa)*15.5,1,Math.sin(fa)*15.5,
   .14,2,.14,darkConc);}
 for(var ci=0;ci<5;ci++)
  bx(g,-6+ci*1.5,.55,10.5,1.25,1.1,1.05,
   ci%2?olive:rust,ci*.16);
 g.position.set(-212,0,124);g.rotation.y=.7;
 finish(g);S.dish=g;
 S.dishParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r85kit",scene);
 g.parent=truck;
 var steel=mat("r85t_steel","#454e4a"),
  iron=mat("r85t_iron","#2e3436"),
  olive=mat("r85t_olive","#596348"),
  amber=mat("r85t_amber","#d58b45"),
  cream=mat("r85t_cream","#ddd6c2"),
  slate=mat("r85t_slate","#3d5a63"),
  rust=mat("r85t_rust","#9a4a32"),
  wood=mat("r85t_wood","#7a5c3a");
 /* ch3: side lockers, jerry cans, shovel and axe */
 var st3=stageNode(g,"r85kit_ch3");
 [-1,1].forEach(function(side){
  bx(st3,side*1.16,.92,-.7,.34,.78,1.7,olive);
  bx(st3,side*1.35,.92,-.7,.05,.62,1.5,slate);
  [-1.28,-.7,-.12].forEach(function(z){
   bx(st3,side*1.39,.92,z,.04,.5,.09,iron);});
  bx(st3,side*1.39,1.18,-.7,.04,.1,.5,amber);
  bx(st3,side*1.2,.78,-1.95,.3,.62,.42,rust);
  bx(st3,side*1.2,1.16,-1.95,.2,.14,.24,iron);
  segment(st3,[side*1.05,1.5,-1.7],
   [side*1.3,.95,-1.7],.04,iron);});
 segment(st3,[-1.28,1.15,.55],[-1.28,2.05,.55],
  .045,wood);
 bx(st3,-1.28,2.2,.55,.3,.34,.06,steel);
 segment(st3,[1.28,1.15,.55],[1.28,2,.55],.045,wood);
 bx(st3,1.34,2.08,.55,.22,.3,.06,iron);
 bx(st3,0,.62,-2.62,1.7,.34,.12,iron);
 [-.55,0,.55].forEach(function(x){
  bx(st3,x,.62,-2.7,.3,.22,.05,amber);});
 S.kitStages[3]=st3;
 /* ch6: roof basket, crates, tarp roll, antenna */
 var st6=stageNode(g,"r85kit_ch6");
 bx(st6,0,2.78,-.5,1.95,.09,2.5,iron);
 [-.95,.95].forEach(function(x){
  segment(st6,[x,2.82,-1.7],[x,3.18,-1.7],.045,iron);
  segment(st6,[x,2.82,.7],[x,3.18,.7],.045,iron);
  segment(st6,[x,3.18,-1.7],[x,3.18,.7],.045,iron);});
 segment(st6,[-.95,3.18,-1.7],[.95,3.18,-1.7],.045,iron);
 segment(st6,[-.95,3.18,.7],[.95,3.18,.7],.045,iron);
 bx(st6,-.48,3.12,-1.15,.82,.58,.95,wood,.08);
 bx(st6,.5,3.08,-1.2,.78,.5,.9,olive,-.06);
 var tarp=cy(st6,0,3.05,-.05,.42,1.7,slate,12);
 tarp.rotation.z=Math.PI/2;
 [-.6,.6].forEach(function(x){
  var strap=tor(st6,x,3.05,-.05,.46,.035,rust);
  strap.rotation.y=Math.PI/2;});
 bx(st6,-.45,3.02,.48,.8,.42,.5,cream,.12);
 S.kitBeaconMat=mat("r85t_lamp","#f2d49a","#000000");
 bx(st6,.62,3.2,.48,.34,.3,.2,S.kitBeaconMat);
 segment(st6,[.92,2.8,-1.72],[1.15,4.6,-1.95],
  .025,iron);
 bx(st6,1.02,4.42,-1.9,.42,.2,.03,rust,.3);
 [-.6,0,.6].forEach(function(x,i){
  bx(st6,x,.98,-2.68,.44,.3,.05,
   i%2?cream:amber,0,i%2?.5:-.5);});
 S.kitStages[6]=st6;
 finish(g);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,lockers:false,basket:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[3])S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[6])S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  lockers:chapter>=3,basket:chapter>=6,
  chapter:chapter};}
function foundationReadout(type,dist){
 if(type!=="wall"&&type!=="gate")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<9?"tight":dist<=26?"good":
  dist<=40?"long":"outside";
 var text=band==="tight"?
  "foundation · "+Math.round(dist)+
   "m from the core, tight line, little room to fight inside":
  band==="good"?
  "foundation · "+Math.round(dist)+
   "m from the core, a line you can hold and repair":
  band==="long"?
  "foundation · "+Math.round(dist)+
   "m from the core, long line, more wall to mend":
  "foundation · "+Math.round(dist)+
   "m from the core, outside easy defence, the horde reaches it first";
 return {band:band,dist:Math.round(dist),text:text};}
function foundationEl(){
 var el=document.getElementById("r85foundation");
 if(!el){el=document.createElement("div");
  el.id="r85foundation";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(676px,calc(100vh - 130px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function foundationTick(){
 var el=foundationEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.foundation&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=foundationReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="good"?"#8da77c":
  r.band==="long"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Foundation</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastFoundHTML){
  el.innerHTML=html;S.lastFoundHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x-66,PL.z+32);
  var cy2=dy>130;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.dish){var dt=Math.hypot(PL.x+212,PL.z-124);
  var ct=dt>330;if(ct!==S.dishCulled){
   S.dishCulled=ct;S.dish.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.72,.58,.3):
  new BABYLON.Color3(0,0,0);
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.62,.5,.24):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.75,.58,.28):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitBeaconMat)S.kitBeaconMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=6?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);
 if(S.dishNode&&!S.dishCulled)
  S.dishNode.rotation.y=Math.sin(now/24000)*.7;}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x-66,PL.z+32);
 if(d<16&&now-S.lastSoundAt>26000){
  S.lastSoundAt=now;
  playSample("clink2",clamp(.3-d*.014,.05,.3));}
 var dt=Math.hypot(PL.x+212,PL.z-124);
 if(dt<70&&now-S.lastDishAt>32000){
  S.lastDishAt=now;
  playSample("static",clamp(.26-dt*.0025,.05,.26));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)foundationTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF84&&
      DF84.state().ready))return;
 S.ready=true;
 buildYard();buildDish();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.dish)buildDish();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF85B={refreshYard:refreshYard,
 toolsFor:toolsFor,refreshKit:refreshKit,
 foundationReadout:foundationReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","foundation","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,toolsOn:S.toolsOn,
  yardCulled:S.yardCulled,dish:!!S.dish,
  dishParts:S.dishParts,dishCulled:S.dishCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 85 wiring: panel section, R85 save trailer, proof. */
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
function aState(){try{return window.DF85A?DF85A.state():{}}
 catch(e){return {}}}
function bState(){try{return window.DF85B?DF85B.state():{}}
 catch(e){return {}}}
var EXPECTED=["~R40~","~R42~","~R45~","~R48~","~R50~",
 "~R51~","~R52~","~R53~","~R54~","~R55~","~R56~",
 "~R57~","~R58~","~R59~","~R60~","~R61~","~R62~",
 "~R63~","~R64~","~R65~","~R66~","~R67~","~R68~",
 "~R69~","~R70~","~R71~","~R72~","~R73~","~R74~",
 "~R75~","~R76~","~R77~","~R78~","~R79~","~R80~",
 "~R81~","~R82~","~R83~","~R84~","~R85~"];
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
 var finalOk=false,tail=code.split("~R85~");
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
 return "<div id='"+idPrefix+"85' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>OPENING PLATE · TOOL LIBRARY "+
  "· RADIO DISH · ROUND 85</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Opening plate "+(a.opening?"ON":"OFF")+
  " · finished "+(a.openingDone||0)+" times"+
  (a.openingVisible?", showing now":"")+"<br>"+
  "Homecoming checkpoint "+(a.homecoming?"ON":"OFF")+
  " · "+(a.homeSaves||0)+" saved"+
  (a.away?", out on a run":"")+
  (a.homePending?", one pending":"")+"<br>"+
  "Laptop frame governor "+(a.governor?"ON":"OFF")+
  " · "+(a.governorSteps||0)+" step-downs, "+
  (a.framesSampled||0)+" frames sampled"+
  (a.lastGovernorText?"<br>"+esc(a.lastGovernorText):"")+
  "<br>Tool library chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7 · "+Math.max(0,b.toolsOn||0)+
  "/8 tools on the pegboard (components)"+
  (b.yardCulled?" · culled while far":"")+"<br>"+
  "Radio dish north-west horizon · "+
  (b.dishParts||0)+" parts, slow sweep, mast light "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, side lockers at chapter 3, roof basket "+
  "at 6, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Foundation whisper "+(a.foundation?"ON":"OFF")+
  " while placing walls and gates<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r85='opening'>Opening plate "+
  (a.opening?"off":"on")+"</button>"+
  "<button data-r85='homecoming'>Homecoming checkpoint "+
  (a.homecoming?"off":"on")+"</button>"+
  "<button data-r85='governor'>Frame governor "+
  (a.governor?"off":"on")+"</button>"+
  "<button data-r85='pacecheck'>Check frame pace</button>"+
  "<button data-r85='sounds'>Tool-library sounds "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r85='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r85='foundation'>Foundation whisper "+
  (a.foundation?"off":"on")+"</button>"+
  "<button data-r85='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r85='copyreport'>Copy round 85 report</button>"+
  "</div></div>";}
function bindSection(root){
 root.querySelectorAll("button[data-r85]").forEach(
  function(btn){var act=btn.getAttribute("data-r85");
   btn.onclick=function(){playSample("ui-click1",.35);
    var a=aState();
    if(act==="pacecheck"){
     if(window.DF85A)DF85A.governorCheck(true);
     refreshSections();return;}
    if(act==="copyreport"){
     if(window.DF85A)DF85A.copyReport();return;}
    var next={};next[act]=!a[act];
    if(window.DF85A)DF85A.setPrefs(next);
    if(window.DF85B)DF85B.setPrefs(next);
    refreshSections();};});}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"85"))
  return;
 var wrap=document.createElement("div");
 wrap.innerHTML=sectionHTML(idPrefix);
 var sec=wrap.firstChild;
 container.appendChild(sec);bindSection(sec);}
function refreshSections(){
 [["r42panelBody","panel"],["sheetBody","sheet"]]
  .forEach(function(pair){
   var c=document.getElementById(pair[0]);if(!c)return;
   var old=c.querySelector("#"+pair[1]+"85");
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
 return {v:1,opening:!!a.opening,
  homecoming:!!a.homecoming,governor:!!a.governor,
  sounds:!!a.sounds,beacon:!!a.beacon,
  foundation:!!a.foundation,kitOn:!!a.kitOn,
  homeSaves:a.homeSaves||0,
  governorSteps:a.governorSteps||0,
  openingDone:a.openingDone||0};}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF85A)DF85A.setPrefs(data);
 if(window.DF85B)DF85B.setPrefs(data);
 return true;}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF84&&DF84.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R85~"+payload+"~"+checksum(payload);}
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R85~");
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
     "the Round 85 trailer was corrupt and was skipped.",
     5600);}}
  refreshSections();return ok;}
 window.exportSave=wrappedExport;
 window.importSave=wrappedImport;
 DF.exportSave=wrappedExport;DF.importSave=wrappedImport;
 S.saveWrapped=true;}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF84&&
      DF84.state().ready&&window.DF85A&&window.DF85B&&
      DF85B.state().ready))return;
 S.ready=true;
 watchPanels();
 setInterval(function(){try{S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF85A)DF85A.tick();
  }catch(e){S.errors++}},400);
 if(/proof=playtest85/.test(location.search+location.hash))
  setTimeout(proof,3500);}
function proof(){
 var steps=[],ok=true;
 function step(name,fn){try{var r=fn();
   if(r){steps.push("PASS "+name+": "+r)}
   else{ok=false;steps.push("FAIL "+name)}}
  catch(e){ok=false;
   steps.push("FAIL "+name+": "+(e&&e.message))}}
 step("opening-plate",function(){
  var first=DF85A.openingDecision(1,0,0,10,true,false);
  var second=DF85A.openingDecision(1,2,0,60,true,false);
  var done=DF85A.openingDecision(1,2,1,90,true,false);
  var day2=DF85A.openingDecision(2,0,0,10,true,false);
  var late=DF85A.openingDecision(1,0,0,300,true,false);
  return first.show&&first.step===1&&
   second.show&&second.step===2&&
   !done.show&&done.done&&!day2.show&&!late.show?
   "day one shows loot then build, one step at a "+
   "time, then clears for good":false;});
 step("homecoming-checkpoint",function(){
  var out=DF85A.homecomingDecision(80,false,true,
   false,false,0);
  var home=DF85A.homecomingDecision(10,true,true,
   false,false,0);
  var busy=DF85A.homecomingDecision(10,true,true,
   false,true,0);
  var never=DF85A.homecomingDecision(10,false,true,
   false,false,0);
  return out.away&&!out.save&&home.save&&
   !busy.save&&busy.postpone&&!never.save?
   "long run arms it, return inside 16m saves, "+
   "busy postpones, staying home stays quiet":false;});
 step("laptop-frame-governor",function(){
  var slow=[],fast=[],i;
  for(i=0;i<200;i++)slow.push(30);
  for(i=0;i<200;i++)fast.push(16);
  var stepDown=DF85A.governorDecision(slow,"high");
  var hold=DF85A.governorDecision(fast,"high");
  var floor=DF85A.governorDecision(slow,"low");
  var few=DF85A.governorDecision([30,30],"med");
  return stepDown.step&&stepDown.to==="med"&&
   !hold.step&&!floor.step&&!few.step?
   stepDown.text+" · steps high to med, holds at "+
   "60fps pace, never below low":false;});
 step("tool-library",function(){
  var f1=DF85B.refreshYard(0,1);
  var f3=DF85B.refreshYard(22,3);
  var f5=DF85B.refreshYard(60,5);
  DF85B.refreshYard();
  var b=DF85B.state();
  return b.yard&&b.yardParts>=70&&
   f1.tools===0&&f3.tools===6&&f5.tools===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   b.yardParts+" parts, pegboard tools track "+
   "components 0/6/8, chapters 2-5 add stages":false;});
 step("radio-dish",function(){
  var b=DF85B.state();
  return b.dish&&b.dishParts>=60?
   b.dishParts+" parts north-west horizon, bowl, "+
   "feed arm, control hut, mast light, slow sweep":
   false;});
 step("truck-kit",function(){
  var t1=DF85B.refreshKit(1);
  var t3=DF85B.refreshKit(3);
  var t6=DF85B.refreshKit(6);
  DF85B.refreshKit();
  var b=DF85B.state();
  return b.kit&&b.kitParts>=30&&
   !t1.lockers&&t3.lockers&&!t3.basket&&t6.basket&&
   t6.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; side lockers "+
   "at chapter 3, roof basket at 6":false;});
 step("foundation-whisper",function(){
  var tight=DF85B.foundationReadout("wall",6);
  var good=DF85B.foundationReadout("gate",18);
  var long=DF85B.foundationReadout("wall",34);
  var out=DF85B.foundationReadout("wall",55);
  var flood=DF85B.foundationReadout("flood",18);
  return tight.band==="tight"&&good.band==="good"&&
   long.band==="long"&&out.band==="outside"&&
   flood===null?
   good.text+" | "+out.text+
   "; silent for non-wall builds":false;});
 step("export-chain-r85",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R85 chain, "+code.length+
   " chars, audit pass, import ok":false;});
 var el=document.createElement("pre");el.id="r85proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 85 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 85\n"+JSON.stringify(DF85.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};}
window.DF85={auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){var a=aState(),b=bState();
  return {ready:S.ready,opening:a.opening,
   openingVisible:a.openingVisible,
   homeSaves:a.homeSaves,away:a.away,
   governorSteps:a.governorSteps,
   framesSampled:a.framesSampled,
   lastGovernorText:a.lastGovernorText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,toolsOn:b.toolsOn,
   yardCulled:b.yardCulled,dish:b.dish,
   dishParts:b.dishParts,dishCulled:b.dishCulled,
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
/* Round 86: first-night readiness whisper, loot
   milestone autosave, laptop memory watch. DF86A. */
(function(){
"use strict";
var S={ready:false,errors:0,readiness:true,
 lootSave:true,memory:true,sounds:true,
 beacon:true,storage:true,kitOn:true,
 lootSaves:0,memoryWarns:0,readinessShown:0,
 lastSavedLoot:-1,pendingAt:0,lastMemoryAt:0,
 lastReadinessDay:0,readinessVisible:false,
 lastMemoryText:"",lastReadinessText:""};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r86")||"null");
 if(p){["readiness","lootSave","memory","sounds",
  "beacon","storage","kitOn"].forEach(function(k){
   if(p[k]===false)S[k]=false});
  ["lootSaves","memoryWarns","readinessShown"].forEach(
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
 "deadfrequency.r86",JSON.stringify({
  readiness:S.readiness,lootSave:S.lootSave,
  memory:S.memory,sounds:S.sounds,
  beacon:S.beacon,storage:S.storage,
  kitOn:S.kitOn,lootSaves:S.lootSaves,
  memoryWarns:S.memoryWarns,
  readinessShown:S.readinessShown}))}catch(e){}}
function refreshSections(){try{if(window.DF86&&
 DF86.refreshSections)DF86.refreshSections()}catch(e){}}
/* ===== first-night readiness: one dusk line, days 1-2 ===== */
function readinessDecision(day,phase,walls,turrets,
 ammo,coreFrac,playing,busy){
 if(!playing)return {show:false,reason:"not in a run"};
 if(day>2)return {show:false,reason:"past the first nights"};
 if(phase!=="dusk")
  return {show:false,reason:"only at dusk"};
 if(busy)return {show:false,reason:"sheet or modal open"};
 var missing=[];
 if((walls||0)<4)missing.push("more wall");
 if((turrets||0)<1)missing.push("a turret");
 if((ammo||0)<20)missing.push("more ammo");
 if((coreFrac==null?1:coreFrac)<.6)
  missing.push("core repairs");
 var score=4-missing.length;
 var band=score>=4?"ready":score>=2?"thin":"exposed";
 var text=band==="ready"?
  "Walls, turret, ammo and core all hold. "+
  "Let them come.":
  "Still short: "+missing.join(", ")+
  ". Fix what you can before dark.";
 return {show:true,band:band,score:score,
  missing:missing,title:"Night "+day+" readiness",
  text:text};}
function readinessEl(){
 var el=document.getElementById("r86ready");
 if(!el){el=document.createElement("div");
  el.id="r86ready";el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:14px;"+
   "bottom:252px;z-index:6;pointer-events:none;"+
   "opacity:0;transition:opacity .3s;"+
   "max-width:min(304px,74vw);"+
   "background:rgba(20,22,20,.9);"+
   "border:1px solid rgba(188,81,70,.55);"+
   "border-left:3px solid #bc5146;border-radius:2px;"+
   "padding:9px 13px;color:#e2dfd3;"+
   "font:500 13.5px 'IBM Plex Sans',sans-serif;"+
   "line-height:1.45";
  document.body.appendChild(el);}
 return el;}
function readinessTick(){
 var el=readinessEl();
 if(!(window.G&&G.playing)){el.style.opacity="0";
  S.readinessVisible=false;return;}
 var walls=0,turrets=0;
 try{(window.DF&&DF.structures||[]).forEach(
  function(s){if(s.type==="wall"||s.type==="gate")
   walls++;if(String(s.type).indexOf("turret")===0)
   turrets++;});}catch(e){}
 var ammo=window.G&&G.res?Number(G.res.ammo)||0:0;
 var coreFrac=G.coreMax?G.coreHP/G.coreMax:1;
 var d=readinessDecision(G.day,G.phase,walls,turrets,
  ammo,coreFrac,true,!!(G.sheetOpen||G.modalOpen));
 if(!S.readiness||!d.show){el.style.opacity="0";
  S.readinessVisible=false;return;}
 var colour=d.band==="ready"?"#8da77c":
  d.band==="thin"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+
  ";letter-spacing:.14em;text-transform:uppercase;"+
  "font-family:'Barlow Condensed',sans-serif;"+
  "font-size:13px'>"+esc(d.title)+" &middot; "+
  esc(d.band)+" "+d.score+"/4</b><br>"+esc(d.text);
 if(el.innerHTML!==html)el.innerHTML=html;
 el.style.borderLeftColor=colour;
 if(!S.readinessVisible&&S.lastReadinessDay!==G.day){
  S.lastReadinessDay=G.day;S.readinessShown++;
  S.lastReadinessText=d.title+": "+d.band+" "+
   d.score+"/4";storePrefs();
  playSample("static",.14);}
 el.style.opacity=".96";S.readinessVisible=true;}
/* ===== loot milestone checkpoint: every ten containers ===== */
function lootDecision(loot,lastSaved,playing,
 suspended,busy){
 loot=Math.max(0,Number(loot)||0);
 lastSaved=Math.max(0,Number(lastSaved)||0);
 if(!playing)return {save:false,reason:"not in a run",
  since:loot-lastSaved};
 if(loot-lastSaved<10)
  return {save:false,reason:"milestone not reached",
   since:loot-lastSaved};
 if(suspended)return {save:false,postpone:true,
  reason:"loot checkpoint postponed, autosave suspended",
  since:loot-lastSaved};
 if(busy)return {save:false,postpone:true,
  reason:"loot checkpoint postponed, sheet or modal open",
  since:loot-lastSaved};
 return {save:true,reason:"ten more containers looted",
  since:loot-lastSaved};}
function lootTick(){
 if(!(window.G&&G.playing))return;
 var loot=G.lootCount||0;
 if(S.lastSavedLoot<0){S.lastSavedLoot=loot;return;}
 if(loot<S.lastSavedLoot)S.lastSavedLoot=loot;
 var busy=!!(G.sheetOpen||G.modalOpen);
 var suspended=false;
 try{suspended=!!(window.DF42&&
  DF42.state().suspended)}catch(e){}
 var now=Date.now();
 var d=lootDecision(loot,S.lastSavedLoot,true,
  suspended,busy);
 if(!S.lootSave){S.pendingAt=0;
  if(d.save)S.lastSavedLoot=loot;return;}
 if(d.save&&!S.pendingAt)S.pendingAt=now+1500;
 if(S.pendingAt&&now>=S.pendingAt){
  var d2=lootDecision(loot,S.lastSavedLoot,true,
   suspended,busy);
  if(d2.save){var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("loot-milestone")!==false)}catch(e){}
   if(ok){S.lootSaves++;S.lastSavedLoot=loot;
    S.pendingAt=0;playSample("clink1",.2);
    storePrefs();refreshSections();}
   else S.pendingAt=now+8000;}
  else if(d2.postpone)S.pendingAt=now+3000;
  else S.pendingAt=0;}}
/* ===== laptop memory watch: save first, then warn ===== */
function memoryDecision(usedMB,limitMB){
 usedMB=Number(usedMB)||0;limitMB=Number(limitMB)||0;
 if(usedMB<=0||limitMB<=0)
  return {warn:false,band:"unknown",ratio:0,
   text:"memory readout unavailable on this browser"};
 var ratio=usedMB/limitMB;
 var band=ratio>=.88?"critical":
  ratio>=.75?"watch":"steady";
 return {warn:band!=="steady",band:band,
  ratio:Math.round(ratio*100)/100,
  text:"memory · "+Math.round(usedMB)+" of "+
   Math.round(limitMB)+" MB heap ("+
   Math.round(ratio*100)+"%)"};}
function memoryCheck(force){
 var used=0,limit=0;
 try{if(performance&&performance.memory){
  used=performance.memory.usedJSHeapSize/1048576;
  limit=performance.memory.jsHeapSizeLimit/1048576;}}
 catch(e){}
 var d=memoryDecision(used,limit);
 S.lastMemoryText=d.text;
 var now=Date.now();
 if(S.memory&&d.warn&&
    (force||now-S.lastMemoryAt>600000)){
  S.lastMemoryAt=now;S.memoryWarns++;
  var saved=false;
  try{saved=!!(window.DF42&&
   DF42.autosave("memory-watch")!==false)}catch(e){}
  storePrefs();playSample("ui-switch7",.3);
  if(window.toast)toast(
   "<b>Laptop memory "+esc(d.band)+".</b><br>"+
   esc(d.text)+". "+
   (saved?"Autosaved just now. ":"")+
   "A reload at a quiet moment will clear the heap.",
   7200);
  refreshSections();}
 else if(force&&window.toast)toast(
  "<b>Memory checked.</b><br>"+esc(d.text)+
  (d.band==="steady"?". This laptop is comfortable.":
   d.band==="unknown"?". Nothing to act on.":
   ". Holding off, warned recently."),5200);
 return d;}
function copyReport(){
 var a=window.DF86A?DF86A.state():{};
 var b=window.DF86B?DF86B.state():{};
 var text="Dead Frequency round 86 report\n"+
  "First-night readiness whisper "+
  (a.readiness?"on":"off")+", shown "+
  (a.readinessShown||0)+" dusks"+
  (a.lastReadinessText?" ("+a.lastReadinessText+")":"")+
  "\nLoot milestone checkpoints saved: "+
  (a.lootSaves||0)+"\n"+
  "Laptop memory watch "+(a.memory?"on":"off")+
  ", "+(a.memoryWarns||0)+" warnings"+
  (a.lastMemoryText?" ("+a.lastMemoryText+")":"")+
  "\nGlasshouse chapter "+
  Math.max(1,b.yardChapter||1)+
  "/7, "+Math.max(0,b.rowsOn||0)+
  "/12 crop rows up (food)\n"+
  "Wind turbines parts: "+(b.turbineParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", rear spare carrier at chapter 4, camp lights at 7\n"+
  "Storage whisper while placing storage\n"+
  "Local, unpushed. No push.";
 function done(ok){if(window.toast)toast(ok?
  "<b>Round 86 report copied.</b>":
  "<b>Copy failed.</b> Clipboard was refused.",3800);}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);}
function tick(){readinessTick();lootTick();
 if(S.memory&&window.G&&G.playing&&
    Date.now()-S.lastMemoryAt>300000&&
    !G.sheetOpen&&!G.modalOpen){
  var d=memoryCheck(false);
  if(!d.warn)S.lastMemoryAt=Date.now()-240000;}}
window.DF86A={readinessDecision:readinessDecision,
 lootDecision:lootDecision,
 memoryDecision:memoryDecision,
 memoryCheck:memoryCheck,copyReport:copyReport,
 tick:tick,
 setPrefs:function(p){if(!p)return;
  ["readiness","lootSave","memory","sounds",
   "beacon","storage","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["lootSaves","memoryWarns","readinessShown"].forEach(
   function(k){if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.readiness){var el=document.getElementById(
   "r86ready");if(el)el.style.opacity="0";}
  storePrefs();},
 state:function(){return {readiness:S.readiness,
  lootSave:S.lootSave,memory:S.memory,
  sounds:S.sounds,beacon:S.beacon,
  storage:S.storage,kitOn:S.kitOn,
  readinessVisible:S.readinessVisible,
  readinessShown:S.readinessShown,
  lastReadinessText:S.lastReadinessText||null,
  lootSaves:S.lootSaves,
  lootPending:!!S.pendingAt,
  sinceLoot:S.lastSavedLoot<0?0:
   Math.max(0,(window.G?G.lootCount||0:0)-
    S.lastSavedLoot),
  memoryWarns:S.memoryWarns,
  lastMemoryText:S.lastMemoryText||null,
  errors:S.errors};}};
})();
;
/* Round 86 continued: glasshouse, wind turbines,
   truck carrier/camp-light kit, storage whisper. DF86B. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 storage:true,kitOn:true,yard:null,yardParts:0,
 yardStages:{},yardChapter:-1,rows:[],rowsOn:-1,
 signMat:null,gaugeMat:null,yardCulled:false,
 turbines:null,rotors:[],turbineParts:0,lampMat:null,
 turbinesCulled:false,kit:null,kitParts:0,kitStages:{},
 kitChapter:-1,kitLampMat:null,lastStorageHTML:"",
 lastSoundAt:0,lastTurbineAt:0,frame:0};
try{var p=JSON.parse(localStorage.getItem(
 "deadfrequency.r86")||"null");
 if(p)["sounds","beacon","storage","kitOn"]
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
 var b=BABYLON.MeshBuilder.CreateBox("r86bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r86cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r86tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;}
function segment(parent,a,b,thick,m){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 var len=Math.hypot(dx,dy,dz);
 var seg=bx(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,
  (a[2]+b[2])/2,thick,thick,len,m,Math.atan2(dx,dz),0);
 seg.rotation.x=-Math.asin(clamp(dy/len,-1,1));
 return seg;}
function finish(g){g.getChildMeshes().forEach(function(m){
 m.isPickable=false;
 try{m.computeWorldMatrix(true);
  m.refreshBoundingInfo()}catch(e){}});}
function countVisible(g){return g.getChildMeshes()
 .filter(function(m){return m.isEnabled()}).length;}
function stageNode(g,name){
 var n=new BABYLON.TransformNode(name,scene);
 n.parent=g;return n;}
function cropRow(parent,x,z,leaf,leaf2,stem,soil,seed){
 var n=stageNode(parent,"r86row");
 n.position.set(x,0,z);
 bx(n,0,.32,0,2.2,.64,1.05,soil);
 bx(n,0,.68,0,2.3,.1,1.15,stem);
 for(var i=0;i<4;i++){
  var px=-.78+i*.52;
  segment(n,[px,.7,0],[px,1.25+(i%2)*.18,0],.05,stem);
  var l1=bx(n,px-.2,1.32+(i%2)*.18,0,.52,.07,.3,
   i%2?leaf:leaf2,.5,.45);
  var l2=bx(n,px+.2,1.42+(i%2)*.14,0,.52,.07,.3,
   i%2?leaf2:leaf,-.5,-.45);
  if((i+seed)%3===0)
   bx(n,px,1.12,.22,.17,.2,.17,
    seed%2?leaf2:leaf,.4);}
 return n;}
function rowsFor(food){var n=Number(food)||0;
 return n>=60?12:n>=48?11:n>=38?10:n>=30?9:
  n>=23?8:n>=17?7:n>=12?6:n>=8?5:n>=5?4:
  n>=3?3:n>=2?2:n>=1?1:0;}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r86yard",scene);
 var wood=mat("r86y_wood","#7a5c3a"),
  darkWood=mat("r86y_dwood","#54402a"),
  steel=mat("r86y_steel","#6a7370"),
  iron=mat("r86y_iron","#2e3436"),
  olive=mat("r86y_olive","#596348"),
  cream=mat("r86y_cream","#ddd6c2"),
  amber=mat("r86y_amber","#d58b45"),
  canvas=mat("r86y_canvas","#8a7f63"),
  slate=mat("r86y_slate","#3d5a63"),
  rust=mat("r86y_rust","#9a4a32"),
  soil=mat("r86y_soil","#3d3226"),
  leaf=mat("r86y_leaf","#5d7a4a"),
  leaf2=mat("r86y_leaf2","#7d9a5c"),
  glass=mat("r86y_glass","#9fc4c2",null,.32);
 bx(g,0,.07,0,16,.14,11,mat("r86y_gravel","#565a54"));
 /* ch1: glasshouse frame, panes, beds, crop rows */
 [[-6.4,-3.4],[6.4,-3.4],[-6.4,3.4],[6.4,3.4],
  [-2.1,-3.4],[2.1,-3.4],[-2.1,3.4],[2.1,3.4]]
  .forEach(function(p){
   bx(g,p[0],1.7,p[1],.16,3.4,.16,iron);});
 segment(g,[-6.4,3.4,-3.4],[0,4.9,-3.4],.12,iron);
 segment(g,[6.4,3.4,-3.4],[0,4.9,-3.4],.12,iron);
 segment(g,[-6.4,3.4,3.4],[0,4.9,3.4],.12,iron);
 segment(g,[6.4,3.4,3.4],[0,4.9,3.4],.12,iron);
 segment(g,[0,4.9,-3.6],[0,4.9,3.6],.14,iron);
 [-3.4,3.4].forEach(function(z){
  segment(g,[-6.4,3.4,z],[6.4,3.4,z],.1,iron);});
 for(var pi=0;pi<6;pi++){
  var px=-5.3+pi*2.12;
  var paneL=bx(g,px,1.7,-3.4,1.95,3.2,.05,glass);
  var paneR=bx(g,px,1.7,3.4,1.95,3.2,.05,glass);
  var roofL=bx(g,px*.5,4.18,-1.72,2.05,.05,3.9,glass);
  roofL.rotation.x=.42;roofL.position.x=px;
  var roofR=bx(g,px,4.18,1.72,2.05,.05,3.9,glass);
  roofR.rotation.x=-.42;}
 bx(g,0,1.25,-3.44,1.3,2.5,.1,darkWood);
 bx(g,0,2.72,-3.44,2.6,.5,.08,cream);
 bx(g,0,2.72,-3.4,1.6,.26,.04,iron);
 S.rows=[];
 for(var ri=0;ri<12;ri++){
  var col=ri%4,row=Math.floor(ri/4);
  S.rows.push(cropRow(g,-4.8+col*3.2,
   -1.9+row*1.9,leaf,leaf2,olive,soil,ri));}
 for(var ci=0;ci<4;ci++){
  cy(g,7.1,.5,-2.6+ci*1.5,.72,1,ci%2?steel:rust,14);
  var hoop=tor(g,7.1,.78,-2.6+ci*1.5,.74,.04,iron);
  hoop.rotation.x=Math.PI/2;}
 bx(g,-7.1,.55,2.4,1.6,1.1,2.6,wood,.15);
 for(var si=0;si<4;si++)
  bx(g,-7.1,1.28,1.5+si*.62,.9,.26,.5,
   si%2?canvas:amber,si*.12);
 /* ch2: water tank, irrigation lines, potting bench */
 var st2=stageNode(g,"r86yard_ch2");
 cy(st2,7.2,1.5,3.6,2.1,3,slate,16);
 cy(st2,7.2,3.12,3.6,2.3,.24,iron,16);
 [-1.9,0,1.9].forEach(function(z){
  segment(st2,[6.4,2.5,z],[-6.2,2.5,z],.05,steel);
  for(var ni=0;ni<5;ni++)
   bx(st2,-5+ni*2.6,2.32,z,.09,.3,.09,amber);});
 segment(st2,[7.2,2.8,3.6],[6.4,2.5,1.9],.06,steel);
 bx(st2,-4.6,.55,4.5,5.2,.18,1.25,wood);
 [-6.8,-4.6,-2.4].forEach(function(x){
  bx(st2,x,.28,4.5,.16,.56,1.05,darkWood);});
 for(var vi=0;vi<5;vi++)
  bx(st2,-6.4+vi*1.05,.92,4.5,.62,.55,.8,
   vi%2?olive:rust,vi*.1);
 segment(st2,[6.9,0,-4.4],[6.2,3.2,-4.4],.07,wood);
 segment(st2,[6.9,0,-3.6],[6.2,3.2,-3.6],.07,wood);
 for(var ri2=0;ri2<5;ri2++)
  segment(st2,[6.84-ri2*.14,.5+ri2*.55,-4.4],
   [6.84-ri2*.14,.5+ri2*.55,-3.6],.05,wood);
 S.yardStages[2]=st2;
 /* ch3: lit sign, lanterns, food gauge */
 var st3=stageNode(g,"r86yard_ch3");
 bx(st3,-7.4,2.5,-4.6,.16,5,.16,darkWood);
 S.signMat=mat("r86y_sign","#e8d9b0","#000000");
 bx(st3,-7.4,4.55,-4.6,3.1,1.05,.1,S.signMat);
 bx(st3,-7.4,4.55,-4.52,2.1,.55,.04,iron);
 bx(st3,-7.4,5.16,-4.6,3.3,.12,.2,iron);
 [[-7.4,4.6],[7.4,-4.6]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);});
 bx(st3,3.4,1.15,4.65,3.4,2.3,.12,slate);
 S.gaugeMat=mat("r86y_gauge","#8da77c","#000000");
 for(var gj=0;gj<4;gj++)
  bx(st3,3.4,1.85-gj*.42,4.73,2.7-gj*.3,.2,.04,
   S.gaugeMat);
 segment(st3,[-7.4,4.9,-4.6],[7.4,3.9,-4.6],.03,iron);
 for(var li=0;li<7;li++)
  bx(st3,-5.2+li*2.05,4.62-li*.14,-4.56,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* ch4: seed shelves, compost bays, cold frames */
 var st4=stageNode(g,"r86yard_ch4");
 bx(st4,6.1,1.5,-.4,.14,3,4.6,darkWood);
 [0.6,1.5,2.4].forEach(function(y){
  bx(st4,5.75,y,-.4,.8,.1,4.6,wood);});
 for(var bn=0;bn<9;bn++)
  bx(st4,5.75,.95+(bn%3)*.9,-2.2+
   Math.floor(bn/3)*1.7,.6,.55,.95,
   bn%2?amber:cream,bn*.07);
 [-3.4,0,3.4].forEach(function(x,i){
  bx(st4,x,.65,4.55,2.6,1.3,1.15,i%2?olive:canvas);
  bx(st4,x,1.42,4.55,2.3,.24,.95,soil);});
 for(var cf=0;cf<3;cf++){
  var frame=bx(st4,-5.6+cf*2.4,.72,-4.5,2.1,.08,1.3,
   glass);frame.rotation.x=.28;
  bx(st4,-5.6+cf*2.4,.34,-4.5,2.1,.62,1.3,wood);}
 S.yardStages[4]=st4;
 /* ch5: beacon mast, banner line, harvest table */
 var st5=stageNode(g,"r86yard_ch5");
 bx(st5,7.4,3.1,4.6,.14,6.2,.14,darkWood);
 S.beaconMat=mat("r86y_beacon","#d4b96a","#000000");
 bx(st5,7.4,6.55,4.6,.55,.7,.55,S.beaconMat);
 bx(st5,7.4,7,4.6,.72,.14,.72,iron);
 segment(st5,[-7.4,5,-4.6],[7.4,6.2,4.6],.03,iron);
 for(var fi=0;fi<7;fi++)
  bx(st5,-5+fi*1.95,5.25+fi*.16,-3.2+fi*1.25,
   .5,.66,.035,fi%2?leaf2:canvas,fi*.35);
 bx(st5,0,.55,-4.7,6.4,.18,1.3,wood);
 [-2.8,0,2.8].forEach(function(x){
  bx(st5,x,.28,-4.7,.16,.56,1.05,darkWood);});
 for(var hi=0;hi<6;hi++)
  bx(st5,-2.6+hi*1.05,.9,-4.7,.8,.5,.85,
   hi%2?leaf:amber,hi*.14);
 S.yardStages[5]=st5;
 g.position.set(-58,0,44);g.rotation.y=.5;
 finish(g);S.yard=g;refreshYard();}
function refreshYard(forceFood,forceChapter){
 if(!S.yard)return {parts:0,rows:0};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);});
 var rows=rowsFor(food);
 S.rows.forEach(function(r,i){
  r.setEnabled(i<rows)});
 S.yardChapter=chapter;S.rowsOn=rows;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,rows:rows,
  chapter:chapter};}
function turbine(parent,x,z,h,cream,iron,rust,phase){
 var n=stageNode(parent,"r86turbine");
 n.position.set(x,0,z);
 cy(n,0,.8,0,5.2,1.6,iron,14,4.2);
 cy(n,0,h/2,0,1.5,h,cream,12,.85);
 for(var lv=0;lv<4;lv++)
  bx(n,0,3+lv*(h/4.4),.82-lv*.08,.55,.8,.1,
   lv%2?rust:iron);
 var rotor=stageNode(n,"r86rotor");
 rotor.position.set(0,h,1.15);
 bx(rotor,0,0,-.75,1.25,1.25,2.4,cream);
 cy(rotor,0,0,.15,1.05,.8,rust,12)
  .rotation.x=Math.PI/2;
 for(var bi=0;bi<3;bi++){
  var blade=bx(rotor,0,h*.3,.2,.62,h*.6,.14,cream);
  var holder=stageNode(rotor,"r86blade");
  blade.parent=holder;
  holder.rotation.z=bi*Math.PI*2/3+phase;}
 S.rotors.push(rotor);
 return n;}
function buildTurbines(){
 if(S.turbines||!window.scene)return;
 var g=new BABYLON.TransformNode("r86turbines",scene);
 var concrete=mat("r86w_conc","#8b8d84"),
  darkConc=mat("r86w_dconc","#5c6058"),
  cream=mat("r86w_cream","#d8dccf"),
  rust=mat("r86w_rust","#9a4a32"),
  iron=mat("r86w_iron","#2e3436"),
  slate=mat("r86w_slate","#3d5a63"),
  olive=mat("r86w_olive","#596348"),
  amber=mat("r86w_amber","#d58b45"),
  rock=mat("r86w_rock","#4c4f4a");
 for(var ri=0;ri<12;ri++){
  var a=ri/12*Math.PI*2;
  bx(g,Math.cos(a)*30,.55,Math.sin(a)*22,
   4.4,1.5,3,rock,a,ri%3*.05);}
 bx(g,0,.35,0,62,.7,44,darkConc);
 turbine(g,-19,-6,27,cream,iron,rust,.2);
 turbine(g,2,7,32,cream,iron,rust,1.4);
 turbine(g,21,-9,24,cream,iron,rust,2.6);
 /* substation, transformers, mast, fence */
 bx(g,-8,2.1,15,9,4.2,5.6,slate,.2);
 var roof=bx(g,-8,4.45,15,9.6,.22,6.2,rust,.2);
 roof.rotation.x=.08;
 for(var wi=0;wi<4;wi++)
  bx(g,-11.2+wi*2.1,2.7,17.85,.95,1.3,.1,
   wi%2?amber:cream,.2);
 for(var ti=0;ti<3;ti++){
  bx(g,7+ti*4.4,1.45,15,3.2,2.9,2.6,olive);
  for(var fin=0;fin<4;fin++)
   bx(g,5.9+ti*4.4+fin*.75,1.45,16.42,.34,2.3,.12,
    iron);
  cy(g,7+ti*4.4,3.35,15,.34,.9,cream,8);}
 segment(g,[-8,4.6,15],[2,26,7],.05,iron);
 segment(g,[11,3.8,15],[21,22,-9],.05,iron);
 cy(g,26,7.5,14,.18,15,iron,8);
 segment(g,[26,13.6,14],[24,13.6,14],.06,iron);
 segment(g,[26,13.6,14],[28,13.6,14],.06,iron);
 S.lampMat=mat("r86w_lamp","#e8a08a","#000000");
 bx(g,26,15.35,14,.55,.55,.55,S.lampMat);
 for(var fi=0;fi<16;fi++){
  var fa=fi/16*Math.PI*2;
  bx(g,Math.cos(fa)*31,1,Math.sin(fa)*23,
   .14,2,.14,darkConc);}
 for(var ci=0;ci<5;ci++)
  bx(g,-24+ci*1.6,.55,13,1.35,1.1,1.05,
   ci%2?olive:rust,ci*.16);
 g.position.set(226,0,-96);g.rotation.y=-.55;
 finish(g);S.turbines=g;
 S.turbineParts=g.getChildMeshes().length;}
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r86kit",scene);
 g.parent=truck;
 var steel=mat("r86t_steel","#454e4a"),
  iron=mat("r86t_iron","#2e3436"),
  olive=mat("r86t_olive","#596348"),
  amber=mat("r86t_amber","#d58b45"),
  cream=mat("r86t_cream","#ddd6c2"),
  slate=mat("r86t_slate","#3d5a63"),
  rust=mat("r86t_rust","#9a4a32"),
  wood=mat("r86t_wood","#7a5c3a"),
  rubber=mat("r86t_rubber","#1d1f1e");
 /* ch4: rear spare carrier, recovery boards, tow strap */
 var st4=stageNode(g,"r86kit_ch4");
 segment(st4,[-.85,.72,-2.55],[-.85,1.85,-2.95],
  .07,iron);
 segment(st4,[.85,.72,-2.55],[.85,1.85,-2.95],
  .07,iron);
 segment(st4,[-.85,1.85,-2.95],[.85,1.85,-2.95],
  .07,iron);
 var spare=tor(st4,0,1.55,-3.02,1.02,.3,rubber);
 var hub=cy(st4,0,1.55,-3.02,.52,.34,steel,12);
 hub.rotation.x=Math.PI/2;
 [-.16,.16].forEach(function(x){
  bx(st4,x,1.55,-3.22,.12,.12,.06,amber);});
 [-1,1].forEach(function(side){
  var board=bx(st4,side*1.24,1.28,-1.35,.08,.52,2.1,
   amber);
  for(var gi=0;gi<5;gi++)
   bx(st4,side*1.3,1.28,-2.15+gi*.4,.04,.4,.16,
    iron);
  segment(st4,[side*1.05,.82,-2.3],
   [side*1.24,1.1,-2.3],.04,iron);});
 var strap=tor(st4,-.72,.95,-2.78,.42,.06,rust);
 bx(st4,.72,.95,-2.78,.5,.34,.1,slate);
 bx(st4,0,.52,-2.72,1.5,.16,.12,iron);
 S.kitStages[4]=st4;
 /* ch7: camp light string, flag, rear work lamp */
 var st7=stageNode(g,"r86kit_ch7");
 segment(st7,[-1.05,2.55,-2.4],[1.05,2.55,-2.4],
  .03,iron);
 segment(st7,[-1.05,2.55,-2.4],[-1.05,1.7,-2.4],
  .03,iron);
 segment(st7,[1.05,2.55,-2.4],[1.05,1.7,-2.4],
  .03,iron);
 S.kitLampMat=mat("r86t_lamp","#f2d49a","#000000");
 for(var li=0;li<7;li++)
  bx(st7,-.9+li*.3,2.42-Math.sin(li/6*Math.PI)*.16,
   -2.4,.15,.2,.15,S.kitLampMat);
 segment(st7,[1.02,2.5,-2.42],[1.22,4.15,-2.62],
  .025,iron);
 bx(st7,1.36,3.92,-2.58,.62,.36,.03,olive,.25);
 bx(st7,1.36,3.92,-2.55,.34,.18,.035,cream,.25);
 bx(st7,-.62,2.28,-2.48,.42,.3,.14,S.kitLampMat);
 bx(st7,.62,2.28,-2.48,.42,.3,.14,S.kitLampMat);
 [-.55,0,.55].forEach(function(x,i){
  bx(st7,x,1.02,-3.24,.4,.26,.05,
   i%2?cream:amber,0,i%2?.5:-.5);});
 bx(st7,0,.78,-3.18,1.25,.3,.08,wood);
 S.kitStages[7]=st7;
 finish(g);S.kit=g;
 S.kitParts=g.getChildMeshes().length;refreshKit();}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,carrier:false,lights:false};
 var chapter=forceChapter!=null?forceChapter:chapterNow();
 if(S.kitStages[4])S.kitStages[4].setEnabled(chapter>=4);
 if(S.kitStages[7])S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  carrier:chapter>=4,lights:chapter>=7,
  chapter:chapter};}
function storageReadout(type,dist){
 if(type!=="storage")return null;
 dist=Math.max(0,Number(dist)||0);
 var band=dist<10?"close":dist<=24?"good":"far";
 var text=band==="close"?
  "storage · "+Math.round(dist)+
   "m from the core, handy every day, first lost if the line breaks":
  band==="good"?
  "storage · "+Math.round(dist)+
   "m from the core, close to work in, clear of the fight":
  "storage · "+Math.round(dist)+
   "m from the core, a long haul with full arms every trip";
 return {band:band,dist:Math.round(dist),text:text};}
function storageEl(){
 var el=document.getElementById("r86storage");
 if(!el){el=document.createElement("div");
  el.id="r86storage";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "top:min(712px,calc(100vh - 94px));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(141,167,124,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);}
 return el;}
function storageTick(){
 var el=storageEl(),ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}catch(e){}
 var on=S.storage&&ghost&&ghost.type&&window.G&&
  G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var dist=Math.hypot((ghost.x||0)-4,(ghost.z||0)+3);
 var r=storageReadout(ghost.type,dist);
 if(!r){el.style.opacity="0";return}
 var colour=r.band==="good"?"#8da77c":
  r.band==="close"?"#d4b96a":"#bc5146";
 var html="<b style='color:"+colour+"'>Storage</b>"+
  " &middot; "+esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastStorageHTML){
  el.innerHTML=html;S.lastStorageHTML=html;}
 el.style.opacity=".94";}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){var dy=Math.hypot(PL.x+58,PL.z-44);
  var cy2=dy>140;if(cy2!==S.yardCulled){
   S.yardCulled=cy2;S.yard.setEnabled(!cy2);}}
 if(S.turbines){var dt=Math.hypot(PL.x-226,PL.z+96);
  var ct=dt>360;if(ct!==S.turbinesCulled){
   S.turbinesCulled=ct;
   S.turbines.setEnabled(!ct);}}}
function yardTick(now){
 var dark=isDark()&&!extrasOff();
 if(S.signMat)S.signMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.72,.58,.3):
  new BABYLON.Color3(0,0,0);
 if(S.gaugeMat)S.gaugeMat.emissiveColor=
  dark&&S.yardChapter>=3?
  new BABYLON.Color3(.4,.58,.32):
  new BABYLON.Color3(0,0,0);
 if(S.beaconMat)S.beaconMat.emissiveColor=
  dark&&S.beacon&&S.yardChapter>=5&&
  Math.floor(now/2000)%2===0?
  new BABYLON.Color3(.75,.58,.28):
  new BABYLON.Color3(0,0,0);
 if(S.lampMat)S.lampMat.emissiveColor=
  dark&&S.beacon&&Math.floor(now/2600)%2===0?
  new BABYLON.Color3(.9,.35,.25):
  new BABYLON.Color3(0,0,0);
 if(S.kitLampMat)S.kitLampMat.emissiveColor=
  dark&&S.beacon&&S.kitChapter>=7?
  new BABYLON.Color3(.85,.62,.3):
  new BABYLON.Color3(0,0,0);
 if(!S.turbinesCulled)S.rotors.forEach(
  function(r,i){r.rotation.z=now/(2600+i*700);});}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)return;
 var now=Date.now();
 var d=Math.hypot(PL.x+58,PL.z-44);
 if(d<16&&now-S.lastSoundAt>26000){
  S.lastSoundAt=now;
  playSample("waves",clamp(.3-d*.014,.05,.3));}
 var dt=Math.hypot(PL.x-226,PL.z+96);
 if(dt<80&&now-S.lastTurbineAt>32000){
  S.lastTurbineAt=now;
  playSample("creak",clamp(.26-dt*.0025,.05,.26));}}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{yardTick(now||performance.now());
  if(S.frame%3===0)storageTick();}
 catch(e){S.errors++}}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF85&&
      DF85.state().ready))return;
 S.ready=true;
 buildYard();buildTurbines();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){try{
   if(!S.yard)buildYard();
   if(!S.turbines)buildTurbines();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();soundTick();
  }catch(e){S.errors++}},700);}
window.DF86B={refreshYard:refreshYard,
 rowsFor:rowsFor,refreshKit:refreshKit,
 storageReadout:storageReadout,
 setPrefs:function(p){if(!p)return;
  ["sounds","beacon","storage","kitOn"]
   .forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();},
 state:function(){return {ready:S.ready,
  yard:!!S.yard,yardParts:S.yardParts,
  yardChapter:S.yardChapter,rowsOn:S.rowsOn,
  yardCulled:S.yardCulled,turbines:!!S.turbines,
  turbineParts:S.turbineParts,
  turbinesCulled:S.turbinesCulled,
  kit:!!S.kit,kitParts:S.kitParts,
  kitChapter:S.kitChapter,errors:S.errors};}};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
