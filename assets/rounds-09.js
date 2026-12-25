/* Dead Frequency round layers chunk 9/15 (extracted R109, deferred; order preserved). */
/* Round 76 wiring: panel section, R76 save trailer, proof. */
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
 try{return window.DF76A?DF76A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF76B?DF76B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R76 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~",
 "~R74~","~R75~","~R76~"];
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
 var tail=code.split("~R76~");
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
 return "<div id='"+idPrefix+"76' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>BREACH WHISPER · DISTILLERY "+
  "· CARGO SHIP · ROUND 76</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Breach whisper "+(a.breach?"ON":"OFF")+
  " · "+esc(a.breachText||"quiet")+"<br>"+
  "Save storage · "+
  esc(a.lastQuotaText||"not run yet")+
  " ("+(a.quotaChecks||0)+" checks)<br>"+
  "Hitch watch · "+esc(a.taskText||"no samples")+
  ", resets "+(a.taskResets||0)+"<br>"+
  "Distillery chapter "+
  Math.max(1,b.stillChapter||1)+"/7 · "+
  Math.max(0,b.jugsOn||0)+
  "/8 demijohns out (water)<br>"+
  "Beached cargo ship south horizon · "+
  (b.shipParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, sun visor and marker lights at "+
  "chapter 3, rear ladder and jerry racks at 7, "+
  "now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Reserve whisper "+(a.reserve?"ON":"OFF")+
  " while placing, only when stock runs tight<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r76='breach'>Breach whisper "+
  (a.breach?"off":"on")+"</button>"+
  "<button data-r76='runQuota'>Weigh storage</button>"+
  "<button data-r76='tasks'>Long-task watch "+
  (a.tasks?"off":"on")+"</button>"+
  "<button data-r76='resetTasks'>Reset task watch</button>"+
  "<button data-r76='sounds'>Distillery clinks "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r76='beacon'>Ship beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r76='reserve'>Reserve whisper "+
  (a.reserve?"off":"on")+"</button>"+
  "<button data-r76='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r76='copyreport'>Copy round 76 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r76]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r76");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="runQuota"){
     if(window.DF76A)DF76A.runQuota();
     return;
    }
    if(act==="resetTasks"){
     if(window.DF76A)DF76A.resetTasks();
     return;
    }
    if(act==="copyreport"){
     if(window.DF76A)DF76A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF76A)DF76A.setPrefs(next);
    if(window.DF76B)DF76B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"76"))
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
   var old=c.querySelector("#"+pair[1]+"76");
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

/* ===== R76 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,breach:!!a.breach,quota:!!a.quota,
  tasks:!!a.tasks,sounds:!!a.sounds,
  beacon:!!a.beacon,reserve:!!a.reserve,
  kitOn:!!a.kitOn,
  breachShows:a.breachShows||0,
  quotaChecks:a.quotaChecks||0,
  taskResets:a.taskResets||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF76A)DF76A.setPrefs(data);
 if(window.DF76B)DF76B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF75&&DF75.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R76~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R76~");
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
     "Round 76 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF75&&
      DF75.state().ready&&window.DF76A&&window.DF76B&&
      DF76B.state().ready))
  return;
 S.ready=true;
 if(window.DF76A){DF76A.css();DF76A.startTasks()}
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF76A)DF76A.tick();
  }catch(e){S.errors++}
 },500);
 if(/proof=playtest76/.test(location.search+location.hash))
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
 step("breach-whisper",function(){
  var list=[
   {type:"wall",frac:.8,x:10,z:-3},
   {type:"gate",frac:.28,x:14,z:-3},
   {type:"wall",frac:.12,x:4,z:-13},
   {type:"turret_mg",frac:.05,x:6,z:-3},
   {type:"wall",frac:.1,dead:true,x:4,z:7}];
  var night=DF76A.breachReadout(list,4,-3,"night");
  var day=DF76A.breachReadout(list,4,-3,"day");
  var sound=DF76A.breachReadout(
   [{type:"wall",frac:.9,x:10,z:-3}],4,-3,"dusk");
  return night.show&&night.type==="wall"&&
   night.urgency==="critical"&&night.point==="N"&&
   night.dist===10&&!day.show&&!sound.show?
   night.text+"; quiet by day and while the "+
   "line holds":false;
 });
 step("distillery-growth",function(){
  var f1=DF76B.refreshStill(0,1);
  var f3=DF76B.refreshStill(40,3);
  var f5=DF76B.refreshStill(120,5);
  DF76B.refreshStill();
  return f1.jugs===0&&f3.jugs===5&&
   f5.jugs===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   "demijohns 0, 5, 8 with water; mash tuns, "+
   "canopy, lit sign, second still, roof tank "+
   "by chapter; parts "+f1.parts+" to "+
   f3.parts+" to "+f5.parts:false;
 });
 step("cargo-ship",function(){
  var b=DF76B.state();
  return b.ship&&b.shipParts>=180?
   b.shipParts+" parts south horizon, container "+
   "stacks, deck cranes, superstructure, beacon":false;
 });
 step("storage-budget",function(){
  var roomy=DF76A.quotaReadout([
   {name:"save.auto",bytes:90000},
   {name:"save.1",bytes:85000},
   {name:"r76",bytes:300}],5*1024*1024);
  var tight=DF76A.quotaReadout([
   {name:"save.auto",bytes:2400000},
   {name:"save.pin71",bytes:2300000}],
   5*1024*1024);
  var none=DF76A.quotaReadout(null,0);
  return roomy.ok&&roomy.heaviest==="save.auto"&&
   roomy.pct<50&&tight.pct>80&&
   tight.verdict!==roomy.verdict&&!none.ok?
   roomy.text+" | "+tight.text:false;
 });
 step("long-tasks",function(){
  var calm=DF76A.taskReadout([],true,120000);
  var rough=DF76A.taskReadout(
   [80,140,320,65,210],true,120000);
  var unsupported=DF76A.taskReadout([],false,0);
  return calm.ok&&calm.count===0&&
   rough.count===5&&rough.worst===320&&
   rough.perMin===2.5&&
   calm.verdict!==rough.verdict&&
   !unsupported.ok?
   calm.text+" | "+rough.text:false;
 });
 step("truck-kit",function(){
  var t1=DF76B.refreshKit(1);
  var t3=DF76B.refreshKit(3);
  var t7=DF76B.refreshKit(7);
  DF76B.refreshKit();
  var b=DF76B.state();
  return b.kit&&b.kitParts>=30&&
   !t1.visor&&t3.visor&&!t3.ladder&&t7.ladder&&
   t7.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; sun visor and "+
   "markers at chapter 3, ladder and jerry racks "+
   "at 7":false;
 });
 step("reserve-whisper",function(){
  var comfy=DF76B.reserveReadout(
   {scrap:7,wood:4},{scrap:40,wood:30});
  var tight=DF76B.reserveReadout(
   {scrap:7,wood:4},{scrap:40,wood:6});
  var short=DF76B.reserveReadout(
   {scrap:12,metal:5},{scrap:9,metal:20});
  var none=DF76B.reserveReadout(null,{});
  return comfy.band==="comfortable"&&
   tight.band==="tight"&&tight.res==="wood"&&
   tight.left===2&&short.band==="short"&&
   short.res==="scrap"&&none===null?
   tight.text+" | "+short.text+
   "; silent while stock is comfortable":false;
 });
 step("export-chain-r76",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R76 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r76proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 76 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 76\n"+
  JSON.stringify(DF76.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF76={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   breach:a.breach,breachText:a.breachText,
   breachShows:a.breachShows,
   quotaChecks:a.quotaChecks,
   lastQuotaText:a.lastQuotaText,
   taskText:a.taskText,taskCount:a.taskCount,
   taskSupported:a.taskSupported,
   taskResets:a.taskResets,
   still:b.still,stillParts:b.stillParts,
   stillChapter:b.stillChapter,jugsOn:b.jugsOn,
   ship:b.ship,shipParts:b.shipParts,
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
/* Round 77: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the threat whisper. When an aggro zombie
     closes within 16m outside your facing arc, one slim
     plate says where it is relative to you (behind, left,
     right), what it is and how far. Silent while every
     threat is in front of you where you can see it.
   - Save: slot freshness ledger. One button reads the
     autosave, backup and three manual slots, names each
     one's day and age, and says plainly whether the
     autosave is the freshest copy of the run.
   - Laptop: frame-pacing sampler. While playing it keeps
     the last 600 frame times and reports median, p95 and
     the share of frames over 25ms, so a stuttery laptop
     can be told apart from a merely slow one. Nothing
     auto-retunes.
   - Upgrades visible: a keeper's tannery east of the base
     grows hide racks, canopy, lit sign, extra vats and a
     roof tank by chapter; cured hides multiply with food
     on hand, so the yard reads from the gate.
   - World: a collapsed cooling tower on the northwest
     horizon, hyperboloid shell, broken rim, rubble skirt
     and pump house; beacon blinks at dusk.
   - Vehicle: bull bar and driving lamps at chapter 4;
     side steps, roof cargo net and rear work lamp at 6.
   - Building: a footprint whisper while placing, shown
     only past 28m from the core, counting down the 36m
     build limit before placement is refused.
   - Atmosphere: recorded timber creaks near the tannery
     only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 threat:true,fresh:true,pacing:true,
 sounds:true,beacon:true,footprint:true,kitOn:true,
 threatShows:0,freshChecks:0,pacingResets:0,
 lastFresh:null,wasThreat:false,lastThreatHTML:"",
 deltas:[],lastFrameAt:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r77")||"null");
 if(p){
  ["threat","fresh","pacing","sounds","beacon",
   "footprint","kitOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["threatShows","freshChecks","pacingResets"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r77",
  JSON.stringify({threat:S.threat,fresh:S.fresh,
   pacing:S.pacing,sounds:S.sounds,
   beacon:S.beacon,footprint:S.footprint,kitOn:S.kitOn,
   threatShows:S.threatShows,
   freshChecks:S.freshChecks,
   pacingResets:S.pacingResets}))}
 catch(e){}
}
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

/* ===== threat whisper: aggro outside the facing arc ===== */
function threatReadout(list,px,pz,yaw){
 if(!Array.isArray(list))return {show:false,text:""};
 var best=null;
 list.forEach(function(z){
  if(!z||z.dead||!z.aggro)return;
  var dx=z.x-px,dz=z.z-pz;
  var dist=Math.hypot(dx,dz);
  if(dist>16||dist<.01)return;
  var rel=Math.atan2(dx,dz)-yaw;
  while(rel>Math.PI)rel-=Math.PI*2;
  while(rel<-Math.PI)rel+=Math.PI*2;
  if(Math.abs(rel)<1.75)return;
  if(!best||dist<best.dist)
   best={type:String(z.type||"zombie"),dist:dist,
    rel:rel};
 });
 if(!best)return {show:false,text:""};
 var where=Math.abs(best.rel)>2.6?"behind you":
  best.rel>0?"on your left":"on your right";
 var dist=Math.max(1,Math.round(best.dist));
 return {show:true,where:where,type:best.type,
  dist:dist,urgency:best.dist<7?"critical":"warn",
  text:where+" · "+best.type+" "+dist+"m"+
   (best.dist<7?", turn now":", closing")};
}
function liveThreat(){
 try{
  var list=typeof zed!=="undefined"?zed:[];
  var px=window.PL?PL.x:4,pz=window.PL?PL.z:-3;
  var yaw=window.PL?Number(PL.yaw)||0:0;
  return threatReadout(list,px,pz,yaw);
 }catch(e){return {show:false,text:""}}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r77threat{position:fixed;left:50%;top:520px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .35s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r77threat b{color:#d58b45}"+
 "#r77threat.critical{border-color:rgba(188,81,70,.85)}"+
 "#r77threat.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r77threat{top:506px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function threatEl(){
 var el=document.getElementById("r77threat");
 if(!el){
  el=document.createElement("div");
  el.id="r77threat";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function threatTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveThreat();
 var on=S.threat&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasThreat){S.threatShows++;storePrefs()}
 S.wasThreat=!!on;
 var el=threatEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastThreatHTML){
  el.innerHTML=html;S.lastThreatHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== slot freshness: which copy of the run is newest ===== */
function ageText(ms){
 if(!(ms>=0))return "unknown age";
 var mins=Math.floor(ms/60000);
 if(mins<1)return "just now";
 if(mins<60)return mins+"m ago";
 var hrs=Math.floor(mins/60);
 if(hrs<24)return hrs+"h ago";
 return Math.floor(hrs/24)+"d ago";
}
function freshReadout(entries,now){
 if(!Array.isArray(entries)||!entries.length)
  return {ok:false,text:"no save slots found yet"};
 var rows=entries.map(function(e){
  return {name:String(e.name||"slot"),
   savedAt:Number(e.savedAt)||0,
   day:Number(e.day)||0};
 });
 var newest=null;
 rows.forEach(function(r){
  if(r.savedAt>0&&(!newest||r.savedAt>newest.savedAt))
   newest=r;
 });
 var auto=null;
 rows.forEach(function(r){
  if(r.name==="autosave")auto=r});
 var verdict;
 if(!newest)verdict="no dated saves, save a code to be safe";
 else if(auto&&newest===auto)
  verdict="autosave is the freshest copy";
 else if(!auto||!auto.savedAt)
  verdict="no dated autosave, "+newest.name+" is freshest";
 else verdict=newest.name+" is newer than the autosave";
 var detail=rows.map(function(r){
  return r.name+(r.day?" day "+r.day:"")+" "+
   (r.savedAt?ageText(now-r.savedAt):"undated");
 }).join(", ");
 return {ok:true,newest:newest?newest.name:null,
  verdict:verdict,
  text:"slot freshness · "+detail+" · "+verdict};
}
function runFresh(){
 var slots=[["autosave","deadfrequency.save.auto"],
  ["backup","deadfrequency.save.backup"],
  ["slot 1","deadfrequency.save.1"],
  ["slot 2","deadfrequency.save.2"],
  ["slot 3","deadfrequency.save.3"]];
 var entries=[];
 slots.forEach(function(pair){
  var raw=null;
  try{raw=localStorage.getItem(pair[1])}catch(e){}
  if(!raw)return;
  var savedAt=0,day=0;
  try{
   var rec=JSON.parse(raw);
   if(rec&&typeof rec==="object"){
    savedAt=Number(rec.savedAt)||0;
    day=Number(rec.day)||0;
   }
  }catch(e){}
  entries.push({name:pair[0],savedAt:savedAt,day:day});
 });
 var r=freshReadout(entries,Date.now());
 S.lastFresh=r;S.freshChecks++;storePrefs();
 playSample("paper1",.35);
 if(window.toast)
  toast("<b>Slot freshness.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+
   ".",6800);
 refreshSections();
 return r;
}

/* ===== frame pacing: median, p95, share over 25ms ===== */
function pacingReadout(deltas){
 var list=(Array.isArray(deltas)?deltas:[])
  .map(function(d){return Number(d)||0})
  .filter(function(d){return d>0&&d<1000})
  .sort(function(a,b){return a-b});
 if(list.length<30)
  return {ok:false,count:list.length,
   text:"frame pacing · collecting, "+
    list.length+"/30 frames"};
 var median=list[Math.floor(list.length/2)];
 var p95=list[Math.min(list.length-1,
  Math.floor(list.length*.95))];
 var over=list.filter(function(d){
  return d>25}).length;
 var pct=Math.round(over/list.length*1000)/10;
 var fps=Math.round(1000/median);
 var verdict=p95<=20?"smooth, laptop holding pace":
  p95<=34?"playable, occasional stutter":
  p95<=50?"stuttery, relief may help":
  "rough, drop a quality step";
 return {ok:true,count:list.length,
  median:Math.round(median*10)/10,
  p95:Math.round(p95*10)/10,pctOver:pct,fps:fps,
  verdict:verdict,
  text:"frame pacing · about "+fps+" fps, median "+
   (Math.round(median*10)/10)+"ms, p95 "+
   (Math.round(p95*10)/10)+"ms, "+pct+
   "% of frames over 25ms · "+verdict};
}
function pacingLoop(now){
 requestAnimationFrame(pacingLoop);
 if(!S.pacing||document.hidden||
    !(window.G&&G.playing)){
  S.lastFrameAt=0;return;
 }
 if(S.lastFrameAt){
  var d=now-S.lastFrameAt;
  if(d>0&&d<250){
   S.deltas.push(d);
   if(S.deltas.length>600)S.deltas.shift();
  }
 }
 S.lastFrameAt=now;
}
function resetPacing(){
 S.deltas=[];S.lastFrameAt=0;
 S.pacingResets++;storePrefs();
 playSample("ui-switch7",.35);
 if(window.toast)
  toast("<b>Frame pacing reset.</b><br>"+
   "Play for half a minute, then read the panel.",
   4200);
 refreshSections();
 return pacingReadout(S.deltas);
}

function copyReport(){
 var a=window.DF77A?DF77A.state():{};
 var b=window.DF77B?DF77B.state():{};
 var text="Dead Frequency round 77 report\n"+
  "Threat whisper: "+(a.threatText||"quiet")+
  " ("+(a.threatShows||0)+" shows)\n"+
  "Slot freshness: "+(a.lastFreshText||"not run yet")+
  " ("+(a.freshChecks||0)+" checks)\n"+
  "Frame pacing: "+(a.pacingText||"no samples")+
  ", resets "+(a.pacingResets||0)+"\n"+
  "Tannery chapter "+
  Math.max(1,b.tanChapter||1)+"/7, "+
  Math.max(0,b.hidesOn||0)+
  "/8 hides curing (food)\n"+
  "Cooling tower parts: "+(b.towerParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", bull bar and lamps at chapter 4, side steps "+
  "and roof net at 6\n"+
  "Footprint whisper while placing, only past 28m "+
  "from the core\n"+
  "Local, unpushed. No push.";
 function done(ok){
  if(window.toast)
   toast(ok?"<b>Round 77 report copied.</b>":
    "<b>Copy failed.</b> Clipboard was refused.",3800);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);
}
function refreshSections(){
 try{if(window.DF77&&DF77.refreshSections)
  DF77.refreshSections()}catch(e){}
}
window.DF77A={threatReadout:threatReadout,
 liveThreat:liveThreat,
 freshReadout:freshReadout,runFresh:runFresh,
 pacingReadout:pacingReadout,resetPacing:resetPacing,
 copyReport:copyReport,css:css,
 startPacing:function(){
  requestAnimationFrame(pacingLoop)},
 tick:function(){threatTick()},
 setPrefs:function(p){
  if(!p)return;
  ["threat","fresh","pacing","sounds","beacon",
   "footprint","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["threatShows","freshChecks","pacingResets"].forEach(
   function(k){
   if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var threat=liveThreat();
  return {threat:S.threat,fresh:S.fresh,
   pacing:S.pacing,sounds:S.sounds,
   beacon:S.beacon,footprint:S.footprint,kitOn:S.kitOn,
   threatText:threat.show?threat.text:"quiet",
   threatShows:S.threatShows,
   freshChecks:S.freshChecks,
   lastFreshText:S.lastFresh?S.lastFresh.text:null,
   pacingText:pacingReadout(S.deltas).text,
   pacingCount:S.deltas.length,
   pacingResets:S.pacingResets,
   errors:S.errors};
 }};
})();
;
/* Round 77 continued: tannery, cooling tower, truck kit,
   footprint whisper. Own helpers, publishes DF77B; final
   block wires panel, save trailer and proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 footprint:true,kitOn:true,
 tan:null,tanParts:0,tanStages:{},
 tanChapter:-1,hides:[],hidesOn:-1,
 signMat:null,flag:null,smoke:[],smokeMats:[],
 tower:null,towerParts:0,towerLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastFootHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r77")||"null");
 if(p)["sounds","beacon","footprint","kitOn"].forEach(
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
 var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}
  catch(e){}}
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
 var b=BABYLON.MeshBuilder.CreateBox("r77bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r77cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r77tor",
  {diameter:d,thickness:thick,tessellation:20},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;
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

/* ===== tannery: grows by chapter, hides track food ===== */
function hidesFor(food){
 var n=Number(food)||0;
 return n>=110?8:n>=80?7:n>=58?6:n>=40?5:
  n>=26?4:n>=15?3:n>=7?2:n>=1?1:0;
}
function vat(parent,x,z,woodM,ironM,liquorM,scale){
 var n=stageNode(parent,"r77vat");
 n.position.set(x,0,z);
 var s=scale||1;
 cy(n,0,.62*s,0,1.9*s,1.24*s,woodM,16,2.05*s);
 cy(n,0,1.22*s,0,1.82*s,.07*s,liquorM,16);
 [.28,.68,1.08].forEach(function(y){
  var hoop=tor(n,0,y*s,0,(1.94+y*.1)*s,.045*s,ironM);
  hoop.rotation.x=Math.PI/2;
 });
 segment(n,[-.7*s,1.25*s,0],[.55*s,1.75*s,.3*s],
  .06*s,woodM);
 bx(n,.62*s,1.8*s,.34*s,.34*s,.08*s,.26*s,woodM,.4);
 return n;
}
function hideRack(parent,x,z,ry,woodM,hideM,paleM){
 var n=stageNode(parent,"r77rack");
 n.position.set(x,0,z);n.rotation.y=ry;
 [-1.5,1.5].forEach(function(px){
  segment(n,[px,0,-.45],[px,2.3,0],.09,woodM);
  segment(n,[px,0,.45],[px,2.3,0],.09,woodM);
  segment(n,[px,.7,-.32],[px,.7,.32],.06,woodM);
 });
 segment(n,[-1.7,2.3,0],[1.7,2.3,0],.07,woodM);
 segment(n,[-1.7,1.15,0],[1.7,1.15,0],.05,woodM);
 var hides=[];
 [-1.05,0,1.05].forEach(function(hx,i){
  var h=stageNode(n,"r77hide");
  var top=bx(h,hx,1.78,.02,.92,1.05,.05,
   i%2?paleM:hideM);
  top.rotation.x=.1;
  var low=bx(h,hx,1.2,-.06,.8,.5,.04,
   i%2?hideM:paleM);
  low.rotation.x=-.14;
  bx(h,hx,2.32,0,.98,.07,.09,woodM);
  hides.push(h);
 });
 return {node:n,hides:hides};
}
function buildTan(){
 if(S.tan||!window.scene)return;
 var g=new BABYLON.TransformNode("r77tan",scene);
 var wood=mat("r77t_wood","#7a5c3a"),
  darkWood=mat("r77t_dwood","#54402a"),
  steel=mat("r77t_steel","#454e4a"),
  iron=mat("r77t_iron","#2e3436"),
  olive=mat("r77t_olive","#596348"),
  hide=mat("r77t_hide","#9a7648"),
  pale=mat("r77t_pale","#c2a878"),
  liquor=mat("r77t_liquor","#4a3b28"),
  cream=mat("r77t_cream","#ddd6c2"),
  amber=mat("r77t_amber","#d58b45"),
  canvas=mat("r77t_canvas","#8a7f63"),
  brick=mat("r77t_brick","#7c4a3a");
 bx(g,0,.07,0,15,.14,9.5,
  mat("r77t_gravel","#6e6a5e"));
 /* chapter 1: vats, one rack of hides, salt sacks */
 vat(g,-4.6,-2.4,wood,iron,liquor,1);
 vat(g,-1.6,-2.7,darkWood,iron,liquor,.88);
 vat(g,1.2,-2.4,wood,iron,liquor,.76);
 var rack1=hideRack(g,-3.4,2.6,.08,darkWood,hide,pale);
 S.hides=rack1.hides.slice();
 for(var si=0;si<5;si++){
  bx(g,4.4+(si%3)*.95,.42,-2.6+
   Math.floor(si/3)*.95,.85,.84,.85,
   si%2?canvas:cream,si*.3);
 }
 [[6.4,.8,.2],[-6.6,.6,-.15]].forEach(function(p){
  bx(g,p[0],.5,p[1],1.25,1,1.05,olive,p[2]);
  bx(g,p[0],1.06,p[1],1.35,.12,1.15,darkWood,p[2]);
 });
 /* chapter 2: second rack, scraping bench, ladder */
 var st2=stageNode(g,"r77tan_ch2");
 var rack2=hideRack(st2,2.6,2.7,-.06,darkWood,pale,hide);
 S.hides=S.hides.concat(rack2.hides);
 bx(st2,-.4,.8,.2,3.2,.14,1.1,wood);
 var beam=bx(st2,-.4,1.05,.2,2.6,.1,.7,pale);
 beam.rotation.z=.06;
 [[-1.8,-.2],[1,-.2],[-1.8,.6],[1,.6]].forEach(
  function(p){bx(st2,p[0],.4,p[1],.14,.8,.14,darkWood)});
 segment(st2,[5.9,.1,-1.4],[5.9,2.6,-2.3],.07,darkWood);
 segment(st2,[6.6,.1,-1.4],[6.6,2.6,-2.3],.07,darkWood);
 for(var ri=0;ri<5;ri++)
  segment(st2,[5.9,.5+ri*.46,-1.56-ri*.17],
   [6.6,.5+ri*.46,-1.56-ri*.17],.05,wood);
 S.tanStages[2]=st2;
 /* chapter 3: canopy, banner, tool shelf */
 var st3=stageNode(g,"r77tan_ch3");
 [[-6.8,-4.1],[6.8,-4.1],[-6.8,4.1],[6.8,4.1],
  [0,-4.1],[0,4.1]].forEach(function(p){
   bx(st3,p[0],1.9,p[1],.18,3.8,.18,darkWood)});
 var canopy=bx(st3,0,3.95,0,14.6,.12,9.2,olive);
 canopy.rotation.x=-.05;
 for(var rb=0;rb<10;rb++)
  bx(st3,-6.5+rb*1.45,4.06,0,.12,.09,9.2,iron);
 bx(st3,0,3.25,4.55,5.6,.95,.07,cream);
 bx(st3,0,3.25,4.62,2.8,.5,.04,hide);
 bx(st3,0,3.25,4.66,1.2,.26,.03,amber);
 bx(st3,5.6,1.5,.9,2.6,.1,.8,wood);
 bx(st3,5.6,.75,.9,2.6,.1,.8,wood);
 for(var ti=0;ti<6;ti++)
  bx(st3,4.6+ti*.4,1.72,.9,.09,.34,.5,
   ti%2?steel:iron,ti*.2);
 S.tanStages[3]=st3;
 /* chapter 4: lit sign, lamp post, extra vats */
 var st4=stageNode(g,"r77tan_ch4");
 bx(st4,-7.4,2.2,4.4,.16,4.4,.16,darkWood);
 S.signMat=mat("r77t_sign","#f2d49a","#000000");
 bx(st4,-7.4,4.15,4.4,2.5,1,.1,S.signMat);
 bx(st4,-7.4,4.15,4.48,1.7,.55,.04,hide);
 bx(st4,-7.4,4.72,4.4,2.7,.12,.2,iron);
 cy(st4,7.3,1.8,4.5,.15,3.6,iron,10);
 segment(st4,[7.3,3.5,4.5],[6.6,3.5,4.5],.06,iron);
 bx(st4,6.55,3.2,4.5,.34,.46,.34,S.signMat);
 vat(st4,4.2,-2.5,wood,iron,liquor,.92);
 vat(st4,-6.2,-2.2,darkWood,iron,liquor,.8);
 var rack3=hideRack(st4,6.1,2.5,.5,darkWood,hide,pale);
 S.hides=S.hides.concat(rack3.hides.slice(0,2));
 S.tanStages[4]=st4;
 /* chapter 5: roof tank, chimney smoke, flag */
 var st5=stageNode(g,"r77tan_ch5");
 [[3.9,-3.9],[5.9,-3.9],[3.9,-1.9],[5.9,-1.9]]
  .forEach(function(p){
   bx(st5,p[0],2.4,p[1],.16,4.8,.16,steel)});
 cy(st5,4.9,5.5,-2.9,2.3,1.5,steel,16);
 cy(st5,4.9,6.45,-2.9,2.3,.45,iron,16,.5);
 segment(st5,[4.9,4.8,-2.9],[3.8,3.2,-2.4],.07,iron);
 cy(st5,-5.8,3.4,-.6,.42,3.4,brick,10);
 bx(st5,-5.8,5.2,-.6,.62,.22,.62,iron);
 S.smoke=[];S.smokeMats=[];
 for(var pi=0;pi<5;pi++){
  var sm=mat("r77t_smoke"+pi,"#9aa0a0",null,.22);
  var puff=bx(st5,-5.8,5.7+pi*.8,-.6,
   .55+pi*.16,.5,.55+pi*.16,sm,pi*.6);
  S.smoke.push(puff);S.smokeMats.push(sm);
 }
 bx(st5,-6.9,3,3.9,.14,6,.14,darkWood);
 S.flag=stageNode(st5,"r77flag");
 S.flag.position.set(-6.9,5.6,3.9);
 bx(S.flag,.85,0,0,1.7,.85,.05,hide);
 bx(S.flag,.85,0,.04,.8,.4,.03,cream);
 S.tanStages[5]=st5;
 g.position.set(44,0,-16);
 g.rotation.y=-.45;
 finish(g);
 S.tan=g;
 refreshTan();
}
function refreshTan(forceFood,forceChapter){
 if(!S.tan)return {parts:0,hides:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var food=forceFood!=null?forceFood:resNow("food");
 [2,3,4,5].forEach(function(n){
  if(S.tanStages[n])
   S.tanStages[n].setEnabled(chapter>=n);
 });
 var hides=hidesFor(food);
 S.hides.forEach(function(h,i){
  h.setEnabled(i<hides)});
 S.tanChapter=chapter;S.hidesOn=hides;
 S.tanParts=countVisible(S.tan);
 return {parts:S.tanParts,hides:hides,
  chapter:chapter};
}
function tanTick(now){
 if(S.signMat)
  S.signMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.tanChapter>=4)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.towerLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/2600)%2===0);
  S.towerLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.flag&&S.tanChapter>=5)
  S.flag.rotation.y=Math.sin(now*.0011)*.16;
 if(S.tanChapter>=5)
  S.smoke.forEach(function(puff,i){
   var t=((now*.00011)+i/5)%1;
   puff.position.y=5.7+t*3.6;
   puff.position.x=-5.8+t*1.4;
   var sc=.7+t*1.1;
   puff.scaling.set(sc,1,sc);
   if(S.smokeMats[i])
    S.smokeMats[i].alpha=.24*(1-t);
  });
}
function tanSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x-44,PL.z+16);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>19000){
  S.lastSoundAt=now;
  playSample("creak",clamp(.3-d*.014,.05,.3));
 }
}

/* ===== collapsed cooling tower: northwest horizon ===== */
function buildTower(){
 if(S.tower||!window.scene)return;
 var g=new BABYLON.TransformNode("r77tower",scene);
 var shell=mat("r77c_shell","#8b8d84"),
  shellDark=mat("r77c_sdark","#6d6f66"),
  inner=mat("r77c_inner","#3c3f3a"),
  rust=mat("r77c_rust","#8a5638"),
  steel=mat("r77c_steel","#4c5852"),
  iron=mat("r77c_iron","#2e3436"),
  olive=mat("r77c_olive","#596348"),
  cream=mat("r77c_cream","#cfc9b8"),
  rubble=mat("r77c_rubble","#75776c"),
  sand=mat("r77c_sand","#7d7460");
 bx(g,0,.5,0,64,1,64,sand);
 /* hyperboloid shell: stacked tapering rings */
 var rings=[[17,4,5,15.4],[15.4,9,5,14],[14,14,5,12.9],
  [12.9,19,5,12.2],[12.2,24,5,12],[12,29,5,12.3],
  [12.3,34,5,13],[13,39,5,13.9]];
 rings.forEach(function(r,i){
  var seg=cy(g,0,r[1]+2.5,0,r[0]*2,r[2],
   i%2?shellDark:shell,22,r[3]*2);
  seg.material=seg.material;
 });
 cy(g,0,41.5,0,25,1.2,inner,22);
 /* broken rim: surviving teeth, one fallen slab */
 for(var ti=0;ti<14;ti++){
  if(ti===3||ti===4||ti===9)continue;
  var a=ti/14*Math.PI*2;
  var tooth=bx(g,Math.cos(a)*13.6,42.6+((ti*7)%3)*.5,
   Math.sin(a)*13.6,3.4,2.2+((ti*5)%3),1.1,
   ti%2?shellDark:shell,-a);
  tooth.rotation.z=((ti*3)%5-2)*.05;
 }
 var slab=bx(g,17,3.2,10,11,7,1.4,shell,.7);
 slab.rotation.z=.5;
 var slab2=bx(g,-15,2.4,13,8,5,1.2,shellDark,-.4);
 slab2.rotation.z=-.42;
 /* base columns and dark throat */
 for(var ci=0;ci<16;ci++){
  var ca=ci/16*Math.PI*2;
  segment(g,[Math.cos(ca)*16.4,.6,Math.sin(ca)*16.4],
   [Math.cos(ca+.12)*15,5.4,Math.sin(ca+.12)*15],
   .55,shellDark);
 }
 cy(g,0,2.2,0,29,3.4,inner,22);
 /* rust streaks and repair bands */
 for(var si=0;si<10;si++){
  var sa=si/10*Math.PI*2+.3;
  bx(g,Math.cos(sa)*13.1,26,Math.sin(sa)*13.1,
   1.1,15,.3,rust,-sa);
 }
 [12,24,36].forEach(function(y){
  var band=tor(g,0,y,0,y===24?24.6:27.5,.32,steel);
  band.rotation.x=Math.PI/2;
 });
 /* rubble skirt */
 for(var ri=0;ri<18;ri++){
  var ra=ri/18*Math.PI*2+ri*.35;
  var rr=19+(ri%4)*2.6;
  bx(g,Math.cos(ra)*rr,1+(ri%3)*.5,Math.sin(ra)*rr,
   2.6+(ri%3),1.4+(ri%2),2.1,
   ri%3?rubble:shellDark,ra);
 }
 /* pump house, pipes, ladder, beacon */
 bx(g,24,3.2,8,11,6.4,8,cream);
 bx(g,24,6.8,8,12,.7,9,steel);
 for(var wi=0;wi<4;wi++)
  bx(g,20.6+wi*2.3,4.4,12.1,1.4,1.8,.2,iron);
 bx(g,24,2,12.1,2,4,.25,olive);
 segment(g,[19,5,6],[13,7,2],.5,rust);
 segment(g,[19,3.4,10],[14,4,5],.42,steel);
 cy(g,28.5,8.6,5,1.5,3.6,rust,12);
 segment(g,[-13.8,2,-4],[-12.6,30,-3.4],.16,iron);
 segment(g,[-13.8,2,-2.8],[-12.6,30,-2.2],.16,iron);
 for(var li=0;li<12;li++)
  segment(g,[-13.75+li*.1,4+li*2.2,-4+li*.05],
   [-13.75+li*.1,4+li*2.2,-2.8+li*.05],.09,steel);
 cy(g,0,44.6,0,.18,3,iron,8);
 S.towerLampMat=mat("r77c_beacon","#e8a08a","#000000");
 bx(g,0,46.4,0,.7,.9,.7,S.towerLampMat);
 bx(g,0,47,0,.9,.16,.9,iron);
 g.position.set(-118,0,-158);
 g.rotation.y=.4;
 finish(g);
 S.tower=g;
 S.towerParts=g.getChildMeshes().length;
}

/* ===== truck bull bar, lamps, steps, roof net ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r77kit",scene);
 g.parent=truck;
 var steel=mat("r77k_steel","#454e4a"),
  iron=mat("r77k_iron","#2e3436"),
  olive=mat("r77k_olive","#596348"),
  amber=mat("r77k_amber","#d58b45"),
  cream=mat("r77k_cream","#ddd6c2"),
  strap=mat("r77k_strap","#94452e");
 /* chapter 4: bull bar and driving lamps */
 var st4=stageNode(g,"r77kit_ch4");
 [-.72,-.24,.24,.72].forEach(function(x){
  segment(st4,[x,.42,2.34],[x,1.18,2.34],.07,steel);
 });
 [.5,.84,1.18].forEach(function(y){
  segment(st4,[-.86,y,2.34],[.86,y,2.34],.065,steel);
 });
 [-1,1].forEach(function(side){
  segment(st4,[side*.86,1.18,2.34],
   [side*.94,.95,1.95],.06,steel);
  segment(st4,[side*.86,.5,2.34],
   [side*.94,.42,1.95],.06,steel);
  bx(st4,side*.48,1.34,2.3,.34,.24,.16,iron);
  bx(st4,side*.48,1.34,2.4,.26,.16,.04,amber);
  segment(st4,[side*.48,1.18,2.34],
   [side*.48,1.24,2.3],.05,iron);
 });
 bx(st4,0,.34,2.28,1.5,.1,.24,iron);
 S.kitStages[4]=st4;
 /* chapter 6: side steps, roof net, work lamp, strap */
 var st6=stageNode(g,"r77kit_ch6");
 [-1,1].forEach(function(side){
  bx(st6,side*1.06,.52,.35,.24,.07,1.9,steel);
  for(var gi=0;gi<6;gi++)
   bx(st6,side*1.06,.57,-.45+gi*.32,.2,.03,.14,iron);
  segment(st6,[side*.94,.5,1.1],[side*1.06,.52,1.1],
   .05,iron);
  segment(st6,[side*.94,.5,-.4],[side*1.06,.52,-.4],
   .05,iron);
 });
 for(var ni=0;ni<5;ni++)
  bx(st6,-.72+ni*.36,2.42,-.9,.05,.04,2.2,olive);
 for(var nj=0;nj<6;nj++)
  bx(st6,0,2.44,-1.9+nj*.4,1.55,.04,.05,olive);
 bx(st6,-.4,2.3,-1.2,.8,.22,1,canvasMat(olive));
 bx(st6,.45,2.28,-.5,.7,.18,.8,strap);
 bx(st6,0,2.36,-2.62,.5,.22,.14,iron);
 bx(st6,0,2.36,-2.7,.38,.14,.04,cream);
 segment(st6,[0,2.2,-2.45],[0,2.3,-2.6],.05,iron);
 var roll=tor(st6,-.72,1.5,-2.62,.44,.09,strap);
 roll.rotation.x=0;
 bx(st6,-.72,1.5,-2.68,.16,.16,.05,iron);
 S.kitStages[6]=st6;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function canvasMat(m){return m}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,bullbar:false,steps:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[4])
  S.kitStages[4].setEnabled(chapter>=4);
 if(S.kitStages[6])
  S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  bullbar:chapter>=4,steps:chapter>=6,
  chapter:chapter};
}

/* ===== footprint whisper while placing ===== */
function footprintReadout(x,z){
 var dist=Math.hypot(Number(x)-4,Number(z)+3);
 if(!(dist>28))return null;
 var rounded=Math.round(dist);
 if(dist>36)
  return {band:"outside",dist:rounded,
   text:"footprint · "+rounded+
    "m from the core, outside the 36m build limit"};
 return {band:"edge",dist:rounded,
  text:"footprint · "+rounded+
   "m from the core, "+Math.max(0,36-rounded)+
   "m of build limit left"};
}
function footprintEl(){
 var el=document.getElementById("r77footprint");
 if(!el){
  el=document.createElement("div");
  el.id="r77footprint";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(600px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function footprintTick(){
 var el=footprintEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.footprint&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=footprintReadout(ghost.x,ghost.z);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.band==="outside"?"#bc5146":"#d58b45")+
  "'>Footprint</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastFootHTML){
  el.innerHTML=html;S.lastFootHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  tanTick(now||performance.now());
  if(S.frame%3===0)footprintTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF76&&
      DF76.state().ready))
  return;
 S.ready=true;
 buildTan();buildTower();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.tan)buildTan();
   if(!S.tower)buildTower();
   if(!S.kit)buildKit();
   refreshTan();refreshKit();
   tanSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF77B={
 refreshTan:refreshTan,hidesFor:hidesFor,
 refreshKit:refreshKit,
 footprintReadout:footprintReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","footprint","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   tan:!!S.tan,tanParts:S.tanParts,
   tanChapter:S.tanChapter,hidesOn:S.hidesOn,
   tower:!!S.tower,towerParts:S.towerParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 77 wiring: panel section, R77 save trailer, proof. */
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
 try{return window.DF77A?DF77A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF77B?DF77B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R77 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~",
 "~R74~","~R75~","~R76~","~R77~"];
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
 var tail=code.split("~R77~");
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
 return "<div id='"+idPrefix+"77' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>THREAT WHISPER · TANNERY "+
  "· COOLING TOWER · ROUND 77</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Threat whisper "+(a.threat?"ON":"OFF")+
  " · "+esc(a.threatText||"quiet")+"<br>"+
  "Save slots · "+
  esc(a.lastFreshText||"not run yet")+
  " ("+(a.freshChecks||0)+" checks)<br>"+
  "Pacing watch · "+esc(a.pacingText||"no samples")+
  ", resets "+(a.pacingResets||0)+"<br>"+
  "Tannery chapter "+
  Math.max(1,b.tanChapter||1)+"/7 · "+
  Math.max(0,b.hidesOn||0)+
  "/8 hides curing (food)<br>"+
  "Collapsed cooling tower northwest horizon · "+
  (b.towerParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, bull bar and driving lamps at "+
  "chapter 4, side steps and roof net at 6, "+
  "now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Footprint whisper "+(a.footprint?"ON":"OFF")+
  " while placing, only past 28m from the core<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r77='threat'>Threat whisper "+
  (a.threat?"off":"on")+"</button>"+
  "<button data-r77='runFresh'>Check slot freshness</button>"+
  "<button data-r77='pacing'>Pacing watch "+
  (a.pacing?"off":"on")+"</button>"+
  "<button data-r77='resetPacing'>Reset pacing</button>"+
  "<button data-r77='sounds'>Tannery creaks "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r77='beacon'>Tower beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r77='footprint'>Footprint whisper "+
  (a.footprint?"off":"on")+"</button>"+
  "<button data-r77='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r77='copyreport'>Copy round 77 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r77]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r77");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="runFresh"){
     if(window.DF77A)DF77A.runFresh();
     return;
    }
    if(act==="resetPacing"){
     if(window.DF77A)DF77A.resetPacing();
     return;
    }
    if(act==="copyreport"){
     if(window.DF77A)DF77A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF77A)DF77A.setPrefs(next);
    if(window.DF77B)DF77B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"77"))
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
   var old=c.querySelector("#"+pair[1]+"77");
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

/* ===== R77 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,threat:!!a.threat,fresh:!!a.fresh,
  pacing:!!a.pacing,sounds:!!a.sounds,
  beacon:!!a.beacon,footprint:!!a.footprint,
  kitOn:!!a.kitOn,
  threatShows:a.threatShows||0,
  freshChecks:a.freshChecks||0,
  pacingResets:a.pacingResets||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF77A)DF77A.setPrefs(data);
 if(window.DF77B)DF77B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF76&&DF76.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R77~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R77~");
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
     "Round 77 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF76&&
      DF76.state().ready&&window.DF77A&&window.DF77B&&
      DF77B.state().ready))
  return;
 S.ready=true;
 if(window.DF77A){DF77A.css();DF77A.startPacing()}
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF77A)DF77A.tick();
  }catch(e){S.errors++}
 },400);
 if(/proof=playtest77/.test(location.search+location.hash))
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
 step("threat-whisper",function(){
  var behind=DF77A.threatReadout([
   {type:"runner",aggro:true,x:4,z:-9},
   {type:"shambler",aggro:true,x:4,z:7},
   {type:"brute",aggro:false,x:4,z:-15},
   {type:"stalker",aggro:true,dead:true,x:4,z:-8}],
   4,-3,0);
  var left=DF77A.threatReadout([
   {type:"shambler",aggro:true,x:12,z:-11}],4,-3,0);
  var front=DF77A.threatReadout([
   {type:"runner",aggro:true,x:4,z:7},
   {type:"runner",aggro:true,x:30,z:-30}],4,-3,0);
  return behind.show&&behind.where==="behind you"&&
   behind.type==="runner"&&behind.dist===6&&
   behind.urgency==="critical"&&
   left.show&&left.where==="on your left"&&
   !front.show?
   behind.text+" | "+left.text+
   "; quiet while threats are in view":false;
 });
 step("tannery-growth",function(){
  var f1=DF77B.refreshTan(0,1);
  var f3=DF77B.refreshTan(40,3);
  var f5=DF77B.refreshTan(110,5);
  DF77B.refreshTan();
  return f1.hides===0&&f3.hides===5&&
   f5.hides===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   "hides 0, 5, 8 with food; second rack, canopy, "+
   "lit sign, extra vats, roof tank by chapter; "+
   "parts "+f1.parts+" to "+f3.parts+" to "+
   f5.parts:false;
 });
 step("cooling-tower",function(){
  var b=DF77B.state();
  return b.tower&&b.towerParts>=70?
   b.towerParts+" parts northwest horizon, "+
   "hyperboloid shell, broken rim, rubble, beacon":false;
 });
 step("slot-freshness",function(){
  var now=1700000000000;
  var fresh=DF77A.freshReadout([
   {name:"autosave",savedAt:now-120000,day:4},
   {name:"slot 1",savedAt:now-86400000,day:3},
   {name:"backup",savedAt:0,day:0}],now);
  var stale=DF77A.freshReadout([
   {name:"autosave",savedAt:now-7200000,day:4},
   {name:"slot 2",savedAt:now-600000,day:5}],now);
  var none=DF77A.freshReadout([],now);
  return fresh.ok&&fresh.newest==="autosave"&&
   stale.newest==="slot 2"&&
   fresh.verdict!==stale.verdict&&!none.ok?
   fresh.text+" | "+stale.text:false;
 });
 step("frame-pacing",function(){
  var smooth=[],rough=[],i;
  for(i=0;i<120;i++)smooth.push(16.7);
  for(i=0;i<120;i++)rough.push(i%3?16.7:58);
  var a=DF77A.pacingReadout(smooth);
  var b=DF77A.pacingReadout(rough);
  var few=DF77A.pacingReadout([16,17,16]);
  return a.ok&&a.fps===60&&a.pctOver===0&&
   b.ok&&b.p95>50&&b.pctOver>30&&
   a.verdict!==b.verdict&&!few.ok?
   a.text+" | "+b.text:false;
 });
 step("truck-kit",function(){
  var t1=DF77B.refreshKit(1);
  var t4=DF77B.refreshKit(4);
  var t6=DF77B.refreshKit(6);
  DF77B.refreshKit();
  var b=DF77B.state();
  return b.kit&&b.kitParts>=35&&
   !t1.bullbar&&t4.bullbar&&!t4.steps&&t6.steps&&
   t6.parts>t4.parts&&t4.parts>t1.parts?
   b.kitParts+" parts on the truck; bull bar and "+
   "lamps at chapter 4, side steps and roof net at 6":
   false;
 });
 step("footprint-whisper",function(){
  var near=DF77B.footprintReadout(10,-3);
  var edge=DF77B.footprintReadout(36,-3);
  var out=DF77B.footprintReadout(44,-3);
  return near===null&&edge.band==="edge"&&
   edge.dist===32&&out.band==="outside"&&
   out.dist===40?
   edge.text+" | "+out.text+
   "; silent inside 28m":false;
 });
 step("export-chain-r77",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R77 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r77proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 77 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 77\n"+
  JSON.stringify(DF77.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF77={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   threat:a.threat,threatText:a.threatText,
   threatShows:a.threatShows,
   freshChecks:a.freshChecks,
   lastFreshText:a.lastFreshText,
   pacingText:a.pacingText,pacingCount:a.pacingCount,
   pacingResets:a.pacingResets,
   tan:b.tan,tanParts:b.tanParts,
   tanChapter:b.tanChapter,hidesOn:b.hidesOn,
   tower:b.tower,towerParts:b.towerParts,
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
/* Round 78: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the gate whisper. From dusk on, if a base
     gate stands open or badly hurt, one slim plate names
     the nearest such gate and how far it is, so the first
     nights are not lost to a gate left swinging. Silent
     by day and while every gate is shut and sound.
   - Save: clock-skew check. One button reads every slot's
     timestamp and flags any save dated in the future,
     which quietly breaks freshness ordering after a
     laptop clock change or a trip across time zones.
   - Laptop: battery watch. Reads the Battery API where
     the laptop offers it and turns charge, charging state
     and time-to-empty into one plain verdict, so a long
     session on a dying battery gets a warning in time.
     Nothing auto-retunes.
   - Upgrades visible: a charcoal burners' yard southwest
     of the base grows kilns, canopy, lit sign and chimney
     smoke by chapter; bagged charcoal multiplies with
     wood on hand, so stores read from the gate.
   - World: a broken aqueduct on the western horizon,
     arched piers, a snapped span, rubble and a beacon
     that blinks at dusk.
   - Vehicle: wheel-arch trims and hub rings at chapter 2;
     exhaust stack with heat shield at chapter 5.
   - Building: a gate-swing whisper while placing, shown
     only when the ghost sits close enough to a gate to
     foul its swing.
   - Atmosphere: recorded fire crackle near the charcoal
     yard only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 gate:true,skew:true,battery:true,
 sounds:true,beacon:true,swing:true,kitOn:true,
 gateShows:0,skewChecks:0,batteryChecks:0,
 lastSkew:null,lastBattery:null,
 wasGate:false,lastGateHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r78")||"null");
 if(p){
  ["gate","skew","battery","sounds","beacon",
   "swing","kitOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["gateShows","skewChecks","batteryChecks"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r78",
  JSON.stringify({gate:S.gate,skew:S.skew,
   battery:S.battery,sounds:S.sounds,
   beacon:S.beacon,swing:S.swing,kitOn:S.kitOn,
   gateShows:S.gateShows,
   skewChecks:S.skewChecks,
   batteryChecks:S.batteryChecks}))}
 catch(e){}
}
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

/* ===== gate whisper: open or failing gates after dark ===== */
function gateReadout(list,px,pz,phase){
 if(phase!=="dusk"&&phase!=="night")
  return {show:false,text:""};
 if(!Array.isArray(list))return {show:false,text:""};
 var best=null;
 list.forEach(function(s){
  if(!s||s.type!=="gate")return;
  var open=Number(s.openTarget!=null?s.openTarget:
   s.open)||0;
  var frac=s.maxhp>0?(Number(s.hp)||0)/s.maxhp:1;
  var bad=open>.5?"open":frac<.35?"failing":null;
  if(!bad)return;
  var dist=Math.hypot((Number(s.x)||0)-px,
   (Number(s.z)||0)-pz);
  if(!best||dist<best.dist)
   best={bad:bad,dist:dist,frac:frac};
 });
 if(!best)return {show:false,text:""};
 var dist=Math.max(1,Math.round(best.dist));
 var urgent=phase==="night"&&best.bad==="open";
 return {show:true,bad:best.bad,dist:dist,
  urgency:urgent?"critical":"warn",
  text:"gate "+best.bad+" · "+dist+"m away"+
   (best.bad==="open"?(phase==="night"?
    ", shut it before they find it":
    ", shut it before dark"):
    ", "+Math.round(best.frac*100)+
    "% left, repair it tonight")};
}
function liveGate(){
 try{
  var list=window.DF&&DF.structures?DF.structures:[];
  var px=window.PL?PL.x:4,pz=window.PL?PL.z:-3;
  var phase=window.G?G.phase:"day";
  return gateReadout(list,px,pz,phase);
 }catch(e){return {show:false,text:""}}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r78gate{position:fixed;left:50%;top:556px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .35s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r78gate b{color:#d58b45}"+
 "#r78gate.critical{border-color:rgba(188,81,70,.85)}"+
 "#r78gate.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r78gate{top:542px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function gateEl(){
 var el=document.getElementById("r78gate");
 if(!el){
  el=document.createElement("div");
  el.id="r78gate";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function gateTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveGate();
 var on=S.gate&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasGate){S.gateShows++;storePrefs()}
 S.wasGate=!!on;
 var el=gateEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastGateHTML){
  el.innerHTML=html;S.lastGateHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== clock skew: saves dated in the future ===== */
function skewReadout(entries,now){
 if(!Array.isArray(entries)||!entries.length)
  return {ok:false,text:"no save slots found yet"};
 var future=[],dated=0;
 entries.forEach(function(e){
  var at=Number(e&&e.savedAt)||0;
  if(at>0){
   dated++;
   if(at>now+300000)
    future.push({name:String(e.name||"slot"),
     aheadMin:Math.round((at-now)/60000)});
  }
 });
 if(!dated)
  return {ok:true,future:0,
   verdict:"no dated saves to check",
   text:"clock skew · no dated saves to check"};
 if(future.length){
  var detail=future.map(function(f){
   return f.name+" is "+f.aheadMin+"m in the future";
  }).join(", ");
  return {ok:true,future:future.length,
   verdict:"future-dated saves break freshness order",
   text:"clock skew · "+detail+
    " · freshness order cannot be trusted until "+
    "those slots are overwritten"};
 }
 return {ok:true,future:0,
  verdict:"every slot timestamp is sane",
  text:"clock skew · "+dated+
   " dated slots, none from the future"};
}
function runSkew(){
 var slots=[["autosave","deadfrequency.save.auto"],
  ["backup","deadfrequency.save.backup"],
  ["slot 1","deadfrequency.save.1"],
  ["slot 2","deadfrequency.save.2"],
  ["slot 3","deadfrequency.save.3"]];
 var entries=[];
 slots.forEach(function(pair){
  var raw=null;
  try{raw=localStorage.getItem(pair[1])}catch(e){}
  if(!raw)return;
  var savedAt=0;
  try{
   var rec=JSON.parse(raw);
   if(rec&&typeof rec==="object")
    savedAt=Number(rec.savedAt)||0;
  }catch(e){}
  entries.push({name:pair[0],savedAt:savedAt});
 });
 var r=skewReadout(entries,Date.now());
 S.lastSkew=r;S.skewChecks++;storePrefs();
 playSample("paper2",.35);
 if(window.toast)
  toast("<b>Clock skew.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+
   ".",6800);
 refreshSections();
 return r;
}

/* ===== battery watch: charge verdict for laptops ===== */
function batteryReadout(info){
 if(!info||typeof info.level!=="number"||
    !isFinite(info.level))
  return {ok:false,
   text:"battery · this browser does not report it"};
 var pct=Math.round(clamp(info.level,0,1)*100);
 var charging=!!info.charging;
 var mins=isFinite(info.dischargingTime)&&
  info.dischargingTime>0&&info.dischargingTime<86400?
  Math.round(info.dischargingTime/60):null;
 var verdict;
 if(charging)verdict=pct>=95?
  "plugged in and nearly full":"plugged in, charging";
 else if(pct<=15)verdict=
  "critical, plug in or save and stop";
 else if(pct<=35)verdict=
  "low, a long night may not finish";
 else if(pct<=60)verdict="half a session in hand";
 else verdict="plenty for a full session";
 return {ok:true,pct:pct,charging:charging,
  mins:mins,verdict:verdict,
  text:"battery · "+pct+"%"+
   (charging?", charging":
    mins!=null?", about "+mins+"m left":"")+
   " · "+verdict};
}
function runBattery(){
 S.batteryChecks++;storePrefs();
 function done(r){
  S.lastBattery=r;
  playSample("ui-switch13",.3);
  if(window.toast)
   toast("<b>Battery watch.</b><br>"+
    esc(r.text.split(" · ").slice(1).join(" · "))+
    ".",6200);
  refreshSections();
  return r;
 }
 if(navigator.getBattery){
  return navigator.getBattery().then(function(b){
   return done(batteryReadout({
    level:b.level,charging:b.charging,
    dischargingTime:b.dischargingTime}));
  }).catch(function(){
   return done(batteryReadout(null))});
 }
 return Promise.resolve(done(batteryReadout(null)));
}

function copyReport(){
 var a=window.DF78A?DF78A.state():{};
 var b=window.DF78B?DF78B.state():{};
 var text="Dead Frequency round 78 report\n"+
  "Gate whisper: "+(a.gateText||"quiet")+
  " ("+(a.gateShows||0)+" shows)\n"+
  "Clock skew: "+(a.lastSkewText||"not run yet")+
  " ("+(a.skewChecks||0)+" checks)\n"+
  "Battery watch: "+
  (a.lastBatteryText||"not run yet")+
  " ("+(a.batteryChecks||0)+" checks)\n"+
  "Charcoal yard chapter "+
  Math.max(1,b.yardChapter||1)+"/7, "+
  Math.max(0,b.sacksOn||0)+
  "/8 charcoal sacks stacked (wood)\n"+
  "Aqueduct parts: "+(b.aquaParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", arch trims at chapter 2, exhaust stack at 5\n"+
  "Gate-swing whisper while placing near a gate\n"+
  "Local, unpushed. No push.";
 function done(ok){
  if(window.toast)
   toast(ok?"<b>Round 78 report copied.</b>":
    "<b>Copy failed.</b> Clipboard was refused.",3800);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);
}
function refreshSections(){
 try{if(window.DF78&&DF78.refreshSections)
  DF78.refreshSections()}catch(e){}
}
window.DF78A={gateReadout:gateReadout,
 liveGate:liveGate,
 skewReadout:skewReadout,runSkew:runSkew,
 batteryReadout:batteryReadout,runBattery:runBattery,
 copyReport:copyReport,css:css,
 tick:function(){gateTick()},
 setPrefs:function(p){
  if(!p)return;
  ["gate","skew","battery","sounds","beacon",
   "swing","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["gateShows","skewChecks","batteryChecks"].forEach(
   function(k){
   if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var gate=liveGate();
  return {gate:S.gate,skew:S.skew,
   battery:S.battery,sounds:S.sounds,
   beacon:S.beacon,swing:S.swing,kitOn:S.kitOn,
   gateText:gate.show?gate.text:"quiet",
   gateShows:S.gateShows,
   skewChecks:S.skewChecks,
   lastSkewText:S.lastSkew?S.lastSkew.text:null,
   batteryChecks:S.batteryChecks,
   lastBatteryText:S.lastBattery?
    S.lastBattery.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 78 continued: charcoal yard, broken aqueduct,
   truck kit, gate-swing whisper. Own helpers, publishes
   DF78B; final block wires panel, save trailer, proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 swing:true,kitOn:true,
 yard:null,yardParts:0,yardStages:{},
 yardChapter:-1,sacks:[],sacksOn:-1,
 signMat:null,flag:null,smoke:[],smokeMats:[],
 aqua:null,aquaParts:0,aquaLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastSwingHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r78")||"null");
 if(p)["sounds","beacon","swing","kitOn"].forEach(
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
 var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}
  catch(e){}}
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
 var b=BABYLON.MeshBuilder.CreateBox("r78bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r78cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r78tor",
  {diameter:d,thickness:thick,tessellation:20},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;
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

/* ===== charcoal yard: grows by chapter, sacks track wood ===== */
function sacksFor(wood){
 var n=Number(wood)||0;
 return n>=120?8:n>=90?7:n>=64?6:n>=44?5:
  n>=28?4:n>=16?3:n>=7?2:n>=1?1:0;
}
function kiln(parent,x,z,earthM,darkM,ironM,scale){
 var n=stageNode(parent,"r78kiln");
 n.position.set(x,0,z);
 var s=scale||1;
 cy(n,0,.85*s,0,3.1*s,1.7*s,earthM,16,.9*s);
 cy(n,0,1.78*s,0,.95*s,.16*s,darkM,12);
 var ring=tor(n,0,.32*s,0,3.0*s,.07*s,ironM);
 ring.rotation.x=Math.PI/2;
 bx(n,0,.42*s,1.42*s,.7*s,.84*s,.14*s,darkM);
 bx(n,0,.95*s,1.34*s,.8*s,.12*s,.2*s,ironM);
 segment(n,[.5*s,1.5*s,.4*s],[1.1*s,2.15*s,.9*s],
  .05*s,ironM);
 return n;
}
function logStack(parent,x,z,ry,woodM,endM){
 var n=stageNode(parent,"r78logs");
 n.position.set(x,0,z);n.rotation.y=ry;
 for(var row=0;row<3;row++)
  for(var i=0;i<4-row;i++){
   var log=cy(n,-.75+i*.5+row*.25,.24+row*.42,0,
    .44,2.4,row%2?endM:woodM,10);
   log.rotation.x=Math.PI/2;
  }
 [-1.05,1.05].forEach(function(px){
  segment(n,[px,0,-1.25],[px,1.35,-1.25],.07,woodM);
  segment(n,[px,0,1.25],[px,1.35,1.25],.07,woodM);
 });
 return n;
}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r78yard",scene);
 var wood=mat("r78y_wood","#7a5c3a"),
  darkWood=mat("r78y_dwood","#54402a"),
  steel=mat("r78y_steel","#454e4a"),
  iron=mat("r78y_iron","#2e3436"),
  olive=mat("r78y_olive","#596348"),
  earth=mat("r78y_earth","#5d5042"),
  charcoal=mat("r78y_char","#26282a"),
  cream=mat("r78y_cream","#ddd6c2"),
  amber=mat("r78y_amber","#d58b45"),
  canvas=mat("r78y_canvas","#8a7f63"),
  brick=mat("r78y_brick","#7c4a3a"),
  endgrain=mat("r78y_end","#b08c5a");
 bx(g,0,.07,0,15,.14,9.5,
  mat("r78y_ash","#5c5a52"));
 /* chapter 1: one kiln, log stack, sack row */
 kiln(g,-4.4,-2.2,earth,charcoal,iron,1);
 logStack(g,3.8,-2.6,.12,wood,endgrain);
 S.sacks=[];
 var spots=[[-6.2,2.9],[-4.4,3.1],[-2.6,2.9],
  [-.8,3.1],[1,2.9],[2.8,3.1],[4.6,2.9],[6.3,3.1]];
 spots.forEach(function(p,i){
  var sack=stageNode(g,"r78sack");
  sack.position.set(p[0],0,p[1]);
  sack.rotation.y=i*.35;
  bx(sack,0,.42,0,.85,.84,.7,i%2?canvas:charcoal);
  bx(sack,0,.9,0,.5,.14,.42,darkWood);
  bx(sack,0,.55,.37,.44,.3,.04,cream);
  S.sacks.push(sack);
 });
 [[6.5,-.4,.2],[-6.7,.4,-.15]].forEach(function(p){
  bx(g,p[0],.5,p[1],1.25,1,1.05,olive,p[2]);
  bx(g,p[0],1.06,p[1],1.35,.12,1.15,darkWood,p[2]);
 });
 /* chapter 2: second kiln, sorting bench, barrow */
 var st2=stageNode(g,"r78yard_ch2");
 kiln(st2,.4,-2.5,earth,charcoal,iron,.82);
 bx(st2,-.6,.8,.4,3.4,.14,1.15,wood);
 bx(st2,-.6,.95,.4,2.8,.1,.8,charcoal);
 [[-2.1,0],[.9,0],[-2.1,.8],[.9,.8]].forEach(
  function(p){bx(st2,p[0],.4,p[1],.14,.8,.14,darkWood)});
 var tray=bx(st2,5.6,.62,.6,1.5,.16,1,steel,.3);
 tray.rotation.z=.05;
 var wheel=tor(st2,6.25,.3,.95,.58,.09,iron);
 wheel.rotation.y=.3;
 segment(st2,[5.1,.55,.25],[4.3,.95,-.2],.05,darkWood);
 segment(st2,[5.9,.55,1.05],[5.2,.95,1.5],.05,darkWood);
 logStack(st2,-5.9,-.9,1.35,wood,endgrain);
 S.yardStages[2]=st2;
 /* chapter 3: canopy, banner, tool rack */
 var st3=stageNode(g,"r78yard_ch3");
 [[-6.8,-4.1],[6.8,-4.1],[-6.8,4.1],[6.8,4.1],
  [0,-4.1],[0,4.1]].forEach(function(p){
   bx(st3,p[0],1.9,p[1],.18,3.8,.18,darkWood)});
 var canopy=bx(st3,0,3.95,0,14.6,.12,9.2,olive);
 canopy.rotation.x=.05;
 for(var rb=0;rb<10;rb++)
  bx(st3,-6.5+rb*1.45,4.06,0,.12,.09,9.2,iron);
 bx(st3,0,3.25,4.55,5.6,.95,.07,cream);
 bx(st3,0,3.25,4.62,2.8,.5,.04,charcoal);
 bx(st3,0,3.25,4.66,1.2,.26,.03,amber);
 bx(st3,6.2,1.1,-.6,.1,2.2,2.4,darkWood);
 for(var ti=0;ti<5;ti++)
  segment(st3,[6.1,1.9,-1.5+ti*.45],
   [5.75,.35,-1.35+ti*.45],.045,ti%2?steel:wood);
 S.yardStages[3]=st3;
 /* chapter 4: lit sign, lamp post, third kiln */
 var st4=stageNode(g,"r78yard_ch4");
 bx(st4,7.4,2.2,4.4,.16,4.4,.16,darkWood);
 S.signMat=mat("r78y_sign","#f2d49a","#000000");
 bx(st4,7.4,4.15,4.4,2.5,1,.1,S.signMat);
 bx(st4,7.4,4.15,4.48,1.7,.55,.04,charcoal);
 bx(st4,7.4,4.72,4.4,2.7,.12,.2,iron);
 cy(st4,-7.3,1.8,4.5,.15,3.6,iron,10);
 segment(st4,[-7.3,3.5,4.5],[-6.6,3.5,4.5],.06,iron);
 bx(st4,-6.55,3.2,4.5,.34,.46,.34,S.signMat);
 kiln(st4,5.2,-2.4,earth,charcoal,iron,.68);
 S.yardStages[4]=st4;
 /* chapter 5: chimney smoke, flag, water butt */
 var st5=stageNode(g,"r78yard_ch5");
 cy(st5,-5.8,3.4,-.6,.42,3.4,brick,10);
 bx(st5,-5.8,5.2,-.6,.62,.22,.62,iron);
 S.smoke=[];S.smokeMats=[];
 for(var pi=0;pi<5;pi++){
  var sm=mat("r78y_smoke"+pi,"#8f9292",null,.22);
  var puff=bx(st5,-5.8,5.7+pi*.8,-.6,
   .55+pi*.16,.5,.55+pi*.16,sm,pi*.6);
  S.smoke.push(puff);S.smokeMats.push(sm);
 }
 bx(st5,6.9,3,3.9,.14,6,.14,darkWood);
 S.flag=stageNode(st5,"r78flag");
 S.flag.position.set(6.9,5.6,3.9);
 bx(S.flag,.85,0,0,1.7,.85,.05,charcoal);
 bx(S.flag,.85,0,.04,.8,.4,.03,amber);
 cy(st5,-6.6,.75,3.2,1.15,1.5,wood,14,1.3);
 cy(st5,-6.6,1.52,3.2,1.05,.06,
  mat("r78y_water","#3d5a63"),14);
 S.yardStages[5]=st5;
 g.position.set(-16,0,-42);
 g.rotation.y=.4;
 finish(g);
 S.yard=g;
 refreshYard();
}
function refreshYard(forceWood,forceChapter){
 if(!S.yard)return {parts:0,sacks:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var wood=forceWood!=null?forceWood:resNow("wood");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);
 });
 var sacks=sacksFor(wood);
 S.sacks.forEach(function(t,i){
  t.setEnabled(i<sacks)});
 S.yardChapter=chapter;S.sacksOn=sacks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,sacks:sacks,
  chapter:chapter};
}
function yardTick(now){
 if(S.signMat)
  S.signMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.yardChapter>=4)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 if(S.aquaLampMat){
  var blink=isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/2400)%2===0);
  S.aquaLampMat.emissiveColor=blink?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 }
 if(reducedMotion()||extrasOff())return;
 if(S.flag&&S.yardChapter>=5)
  S.flag.rotation.y=Math.sin(now*.0012)*.16;
 if(S.yardChapter>=5)
  S.smoke.forEach(function(puff,i){
   var t=((now*.00012)+i/5)%1;
   puff.position.y=5.7+t*3.6;
   puff.position.x=-5.8+t*1.4;
   var sc=.7+t*1.1;
   puff.scaling.set(sc,1,sc);
   if(S.smokeMats[i])
    S.smokeMats[i].alpha=.24*(1-t);
  });
}
function yardSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x+16,PL.z+42);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>18000){
  S.lastSoundAt=now;
  playSample("fire",clamp(.32-d*.015,.05,.32));
 }
}

/* ===== broken aqueduct: western horizon ===== */
function buildAqua(){
 if(S.aqua||!window.scene)return;
 var g=new BABYLON.TransformNode("r78aqua",scene);
 var stone=mat("r78a_stone","#8a8578"),
  stoneDark=mat("r78a_sdark","#6b675c"),
  brick=mat("r78a_brick","#7c5a4a"),
  moss=mat("r78a_moss","#596348"),
  iron=mat("r78a_iron","#2e3436"),
  sand=mat("r78a_sand","#7d7460");
 bx(g,0,.5,0,150,1,30,sand);
 /* piers with arch rings, middle span snapped */
 var pierX=[-63,-45,-27,-9,9,27,45,63];
 pierX.forEach(function(x,i){
  var broken=(i===3||i===4);
  var h=broken?13:19;
  bx(g,x,h/2,0,4.4,h,5.2,i%2?stoneDark:stone);
  bx(g,x,1.1,0,6,2.2,7,stoneDark);
  bx(g,x,h-.6,0,5.4,1.2,6.2,brick);
  for(var band=0;band<4;band++)
   bx(g,x,3.4+band*4.2,2.66,4.5,.5,.14,brick);
  if(broken)
   bx(g,x+(i===3?1.4:-1.4),h+.7,0,2.2,1.6,4.4,
    stone,i===3?.3:-.3);
 });
 for(var ai=0;ai<7;ai++){
  if(ai===3)continue;
  var cx=(pierX[ai]+pierX[ai+1])/2;
  var arch=tor(g,cx,13.5,0,13.6,1.15,
   ai%2?brick:stone);
  arch.scaling.set(1,.62,.42);
  bx(g,cx,17.6,0,18,1.6,5.6,stone);
  bx(g,cx,16.6,0,18,.5,6.2,stoneDark);
 }
 /* water channel along the surviving runs */
 [-36,36].forEach(function(cx){
  bx(g,cx,19.3,-2.5,72,1.6,.7,stoneDark);
  bx(g,cx,19.3,2.5,72,1.6,.7,stoneDark);
  bx(g,cx,18.7,0,72,.5,5.6,brick);
  bx(g,cx,18.98,0,70,.08,4.2,moss);
 });
 /* snapped ends, fallen arch chunks, rubble skirt */
 var stubL=bx(g,-6.5,16.8,0,7,1.8,5.4,stone);
 stubL.rotation.z=-.14;
 var stubR=bx(g,6.5,16.8,0,7,1.8,5.4,stone);
 stubR.rotation.z=.14;
 [[-3,1.6,4,.5],[2.5,1.2,-3,-.4],[0,2.2,.5,.9],
  [-6,.9,-5,.2],[6,.9,5,-.6]].forEach(function(p){
   var chunk=bx(g,p[0],p[1],p[2],5.5,2.4,3.4,
    stone,p[3]);
   chunk.rotation.z=p[3]*.4;
  });
 for(var ri=0;ri<16;ri++)
  bx(g,-14+ri*1.9,.55,(ri%3-1)*4.6,
   1.6,.9,1.3,ri%2?stoneDark:brick,ri*.55);
 /* maintenance walkway, rails, beacon */
 bx(g,-36,20.35,3.4,72,.18,1.4,iron);
 bx(g,36,20.35,3.4,72,.18,1.4,iron);
 for(var post=0;post<13;post++){
  if(post===6)continue;
  bx(g,-66+post*11,20.9,4,.12,1.1,.12,iron);
 }
 segment(g,[-72,21.45,4],[-8,21.45,4],.06,iron);
 segment(g,[8,21.45,4],[72,21.45,4],.06,iron);
 cy(g,63,21.6,0,.16,3.4,iron,8);
 S.aquaLampMat=mat("r78a_beacon","#e8a08a","#000000");
 bx(g,63,23.6,0,.55,.7,.55,S.aquaLampMat);
 bx(g,63,24.05,0,.7,.14,.7,iron);
 /* scrub at the pier feet */
 for(var si=0;si<10;si++)
  bx(g,-58+si*12.5,.8,6.5+(si%2)*3,2.4,1.6,2,
   moss,si*.7);
 g.position.set(-128,0,64);
 g.rotation.y=.62;
 finish(g);
 S.aqua=g;
 S.aquaParts=g.getChildMeshes().length;
}

/* ===== truck arch trims, hub rings, exhaust stack ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r78kit",scene);
 g.parent=truck;
 var steel=mat("r78t_steel","#454e4a"),
  iron=mat("r78t_iron","#2e3436"),
  olive=mat("r78t_olive","#596348"),
  amber=mat("r78t_amber","#d58b45"),
  cream=mat("r78t_cream","#ddd6c2");
 /* chapter 2: arch trims, hub rings, fuel guard */
 var st2=stageNode(g,"r78kit_ch2");
 [-1,1].forEach(function(side){
  [1.55,-1.55].forEach(function(z){
   var arch=tor(st2,side*1.02,.62,z,1.28,.09,olive);
   arch.rotation.y=Math.PI/2;
   var hub=tor(st2,side*1.06,.55,z,.5,.07,steel);
   hub.rotation.y=Math.PI/2;
   bx(st2,side*1.08,.55,z,.06,.2,.2,amber);
  });
  bx(st2,side*1.0,.28,0,.08,.34,1.7,iron);
 });
 bx(st2,-1.0,1.18,-.4,.06,.42,.42,steel);
 bx(st2,-1.04,1.18,-.4,.04,.26,.26,iron);
 bx(st2,0,1.02,2.06,1.7,.3,.08,olive);
 for(var gi=0;gi<5;gi++)
  bx(st2,-.64+gi*.32,1.02,2.11,.14,.22,.04,iron);
 S.kitStages[2]=st2;
 /* chapter 5: exhaust stack, heat shield, cab step */
 var st5=stageNode(g,"r78kit_ch5");
 cy(st5,.92,1.85,-1.28,.17,2.5,steel,12);
 cy(st5,.92,3.16,-1.28,.24,.16,iron,12,.3);
 var flap=bx(st5,.92,3.32,-1.28,.3,.05,.3,iron);
 flap.rotation.z=.35;
 bx(st5,1.04,1.8,-1.28,.05,1.7,.44,iron);
 for(var hi=0;hi<6;hi++)
  bx(st5,1.08,1.18+hi*.26,-1.28,.03,.1,.3,amber);
 [.75,1.55,2.35].forEach(function(y){
  var clampRing=tor(st5,.92,y,-1.28,.21,.035,iron);
  clampRing.rotation.x=Math.PI/2;
 });
 segment(st5,[.92,.62,-1.28],[.7,.4,-.7],.07,steel);
 [-1,1].forEach(function(side){
  bx(st5,side*1.08,.42,.95,.34,.08,.9,steel);
  segment(st5,[side*.95,.72,.65],
   [side*1.08,.46,.65],.045,iron);
  segment(st5,[side*.95,.72,1.25],
   [side*1.08,.46,1.25],.045,iron);
  bx(st5,side*1.08,.48,.95,.36,.04,.86,amber);
 });
 bx(st5,0,2.18,-1.32,1.8,.34,.06,cream);
 bx(st5,0,2.18,-1.36,1.1,.18,.03,olive);
 S.kitStages[5]=st5;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,trims:false,stack:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[2])
  S.kitStages[2].setEnabled(chapter>=2);
 if(S.kitStages[5])
  S.kitStages[5].setEnabled(chapter>=5);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  trims:chapter>=2,stack:chapter>=5,
  chapter:chapter};
}

/* ===== gate-swing whisper while placing ===== */
function swingReadout(x,z,list){
 if(!Array.isArray(list))return null;
 var best=null;
 list.forEach(function(s){
  if(!s||s.type!=="gate")return;
  var dist=Math.hypot((Number(x)||0)-
   (Number(s.x)||0),(Number(z)||0)-
   (Number(s.z)||0));
  if(dist<3.2&&(!best||dist<best))best=dist;
 });
 if(best==null)return null;
 var rounded=Math.round(best*10)/10;
 return {band:best<1.6?"fouling":"close",dist:rounded,
  text:"gate swing · "+rounded+
   "m from a gate, "+
   (best<1.6?"this would foul its swing":
    "keep the swing arc clear")};
}
function swingEl(){
 var el=document.getElementById("r78swing");
 if(!el){
  el=document.createElement("div");
  el.id="r78swing";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(636px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function swingTick(){
 var el=swingEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.swing&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var list=window.DF&&DF.structures?DF.structures:[];
 var r=swingReadout(ghost.x,ghost.z,list);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.band==="fouling"?"#bc5146":"#d58b45")+
  "'>Gate swing</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastSwingHTML){
  el.innerHTML=html;S.lastSwingHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  yardTick(now||performance.now());
  if(S.frame%3===0)swingTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF77&&
      DF77.state().ready))
  return;
 S.ready=true;
 buildYard();buildAqua();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.yard)buildYard();
   if(!S.aqua)buildAqua();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();
   yardSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF78B={
 refreshYard:refreshYard,sacksFor:sacksFor,
 refreshKit:refreshKit,
 swingReadout:swingReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","swing","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   yard:!!S.yard,yardParts:S.yardParts,
   yardChapter:S.yardChapter,sacksOn:S.sacksOn,
   aqua:!!S.aqua,aquaParts:S.aquaParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 78 wiring: panel section, R78 save trailer, proof. */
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
 try{return window.DF78A?DF78A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF78B?DF78B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R78 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~",
 "~R74~","~R75~","~R76~","~R77~","~R78~"];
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
 var tail=code.split("~R78~");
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
 return "<div id='"+idPrefix+"78' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>GATE WHISPER · CHARCOAL YARD "+
  "· AQUEDUCT · ROUND 78</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Gate whisper "+(a.gate?"ON":"OFF")+
  " · "+esc(a.gateText||"quiet")+"<br>"+
  "Clock skew · "+
  esc(a.lastSkewText||"not run yet")+
  " ("+(a.skewChecks||0)+" checks)<br>"+
  "Battery watch · "+
  esc(a.lastBatteryText||"not run yet")+
  " ("+(a.batteryChecks||0)+" checks)<br>"+
  "Charcoal yard chapter "+
  Math.max(1,b.yardChapter||1)+"/7 · "+
  Math.max(0,b.sacksOn||0)+
  "/8 charcoal sacks stacked (wood)<br>"+
  "Broken aqueduct western horizon · "+
  (b.aquaParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, arch trims at chapter 2, exhaust stack "+
  "at 5, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Gate-swing whisper "+(a.swing?"ON":"OFF")+
  " while placing near a gate<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r78='gate'>Gate whisper "+
  (a.gate?"off":"on")+"</button>"+
  "<button data-r78='runSkew'>Check clock skew</button>"+
  "<button data-r78='runBattery'>Check battery</button>"+
  "<button data-r78='sounds'>Yard fire crackle "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r78='beacon'>Aqueduct beacon "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r78='swing'>Gate-swing whisper "+
  (a.swing?"off":"on")+"</button>"+
  "<button data-r78='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r78='copyreport'>Copy round 78 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r78]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r78");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="runSkew"){
     if(window.DF78A)DF78A.runSkew();
     return;
    }
    if(act==="runBattery"){
     if(window.DF78A)DF78A.runBattery();
     return;
    }
    if(act==="copyreport"){
     if(window.DF78A)DF78A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF78A)DF78A.setPrefs(next);
    if(window.DF78B)DF78B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"78"))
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
   var old=c.querySelector("#"+pair[1]+"78");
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

/* ===== R78 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,gate:!!a.gate,skew:!!a.skew,
  battery:!!a.battery,sounds:!!a.sounds,
  beacon:!!a.beacon,swing:!!a.swing,
  kitOn:!!a.kitOn,
  gateShows:a.gateShows||0,
  skewChecks:a.skewChecks||0,
  batteryChecks:a.batteryChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF78A)DF78A.setPrefs(data);
 if(window.DF78B)DF78B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF77&&DF77.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R78~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R78~");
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
     "Round 78 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF77&&
      DF77.state().ready&&window.DF78A&&window.DF78B&&
      DF78B.state().ready))
  return;
 S.ready=true;
 if(window.DF78A)DF78A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF78A)DF78A.tick();
  }catch(e){S.errors++}
 },400);
 if(/proof=playtest78/.test(location.search+location.hash))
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
 step("gate-whisper",function(){
  var open=DF78A.gateReadout([
   {type:"gate",x:14,z:-3,openTarget:1,hp:90,maxhp:100},
   {type:"gate",x:4,z:7,openTarget:0,hp:100,maxhp:100}],
   4,-3,"night");
  var hurt=DF78A.gateReadout([
   {type:"gate",x:4,z:3,openTarget:0,hp:20,maxhp:100}],
   4,-3,"dusk");
  var day=DF78A.gateReadout([
   {type:"gate",x:14,z:-3,openTarget:1,hp:90,maxhp:100}],
   4,-3,"day");
  var shut=DF78A.gateReadout([
   {type:"gate",x:4,z:7,openTarget:0,hp:100,maxhp:100}],
   4,-3,"night");
  return open.show&&open.bad==="open"&&open.dist===10&&
   open.urgency==="critical"&&hurt.show&&
   hurt.bad==="failing"&&!day.show&&!shut.show?
   open.text+" | "+hurt.text+
   "; silent by day and when shut":false;
 });
 step("charcoal-yard",function(){
  var f1=DF78B.refreshYard(0,1);
  var f3=DF78B.refreshYard(44,3);
  var f5=DF78B.refreshYard(120,5);
  DF78B.refreshYard();
  return f1.sacks===0&&f3.sacks===5&&
   f5.sacks===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   "sacks 0, 5, 8 with wood; second kiln, canopy, "+
   "lit sign, third kiln, chimney by chapter; "+
   "parts "+f1.parts+" to "+f3.parts+" to "+
   f5.parts:false;
 });
 step("aqueduct",function(){
  var b=DF78B.state();
  return b.aqua&&b.aquaParts>=80?
   b.aquaParts+" parts western horizon, "+
   "arched piers, snapped span, rubble, beacon":false;
 });
 step("clock-skew",function(){
  var now=1700000000000;
  var sane=DF78A.skewReadout([
   {name:"autosave",savedAt:now-120000},
   {name:"slot 1",savedAt:now-86400000}],now);
  var skewed=DF78A.skewReadout([
   {name:"autosave",savedAt:now+3600000},
   {name:"slot 2",savedAt:now-600000}],now);
  var none=DF78A.skewReadout([],now);
  return sane.ok&&sane.future===0&&
   skewed.future===1&&
   sane.verdict!==skewed.verdict&&!none.ok?
   sane.text+" | "+skewed.text:false;
 });
 step("battery-watch",function(){
  var full=DF78A.batteryReadout(
   {level:.92,charging:false,dischargingTime:14400});
  var low=DF78A.batteryReadout(
   {level:.12,charging:false,dischargingTime:1500});
  var plugged=DF78A.batteryReadout(
   {level:.5,charging:true,dischargingTime:Infinity});
  var none=DF78A.batteryReadout(null);
  return full.ok&&full.pct===92&&full.mins===240&&
   low.pct===12&&plugged.charging&&
   full.verdict!==low.verdict&&!none.ok?
   full.text+" | "+low.text+" | "+plugged.text:false;
 });
 step("truck-kit",function(){
  var t1=DF78B.refreshKit(1);
  var t2=DF78B.refreshKit(2);
  var t5=DF78B.refreshKit(5);
  DF78B.refreshKit();
  var b=DF78B.state();
  return b.kit&&b.kitParts>=30&&
   !t1.trims&&t2.trims&&!t2.stack&&t5.stack&&
   t5.parts>t2.parts&&t2.parts>t1.parts?
   b.kitParts+" parts on the truck; arch trims and "+
   "hub rings at chapter 2, exhaust stack at 5":
   false;
 });
 step("gate-swing-whisper",function(){
  var gates=[{type:"gate",x:4,z:7}];
  var far=DF78B.swingReadout(10,-3,gates);
  var close=DF78B.swingReadout(4,4.4,gates);
  var foul=DF78B.swingReadout(4,6,gates);
  return far===null&&close.band==="close"&&
   close.dist===2.6&&foul.band==="fouling"&&
   foul.dist===1?
   close.text+" | "+foul.text+
   "; silent past 3.2m":false;
 });
 step("export-chain-r78",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R78 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r78proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 78 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 78\n"+
  JSON.stringify(DF78.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF78={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   gate:a.gate,gateText:a.gateText,
   gateShows:a.gateShows,
   skewChecks:a.skewChecks,
   lastSkewText:a.lastSkewText,
   batteryChecks:a.batteryChecks,
   lastBatteryText:a.lastBatteryText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,sacksOn:b.sacksOn,
   aqua:b.aqua,aquaParts:b.aquaParts,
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
/* Round 79: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the core whisper. From dusk on, if the
     radio core is badly hurt, one slim plate names its
     remaining strength and the repair cost, so a first
     night is not lost to a core nobody checked. Silent
     by day and while the core is sound.
   - Save: duplicate-slot check. One button hashes every
     slot and flags identical copies, because a backup
     that matches the autosave byte for byte is no backup
     at all when the run goes wrong.
   - Laptop: graphics verdict. Reads the renderer string
     the browser reports and turns it into one plain line
     about integrated or discrete graphics, so quality
     choices on a laptop start from the actual chip.
     Nothing auto-retunes.
   - Upgrades visible: a signal workshop north-west of
     the base grows masts, a turning dish, canopy, lit
     sign and beacon by chapter; parts crates multiply
     with electronics on hand, so stores read from the
     gate.
   - World: a derelict Ferris wheel on the eastern
     horizon, rim, spokes, hanging cabins, snapped
     supports and a beacon that blinks at dusk.
   - Vehicle: roof light bar at chapter 3; bull bar and
     tow hooks at chapter 6.
   - Building: an access whisper while placing, shown
     only when the ghost sits close enough to a storage
     crate, workbench or bed to block using it.
   - Atmosphere: recorded radio static near the signal
     workshop only. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 core:true,dup:true,gpu:true,
 sounds:true,beacon:true,access:true,kitOn:true,
 coreShows:0,dupChecks:0,gpuChecks:0,
 lastDup:null,lastGpu:null,
 wasCore:false,lastCoreHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r79")||"null");
 if(p){
  ["core","dup","gpu","sounds","beacon",
   "access","kitOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["coreShows","dupChecks","gpuChecks"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r79",
  JSON.stringify({core:S.core,dup:S.dup,
   gpu:S.gpu,sounds:S.sounds,
   beacon:S.beacon,access:S.access,kitOn:S.kitOn,
   coreShows:S.coreShows,
   dupChecks:S.dupChecks,
   gpuChecks:S.gpuChecks}))}
 catch(e){}
}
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

/* ===== core whisper: radio core hurt after dark ===== */
function coreReadout(hp,maxhp,phase){
 if(phase!=="dusk"&&phase!=="night")
  return {show:false,text:""};
 var max=Number(maxhp)||0;
 if(max<=0)return {show:false,text:""};
 var frac=clamp((Number(hp)||0)/max,0,1);
 if(frac>=.55)return {show:false,text:""};
 var pct=Math.round(frac*100);
 var critical=frac<.35;
 return {show:true,pct:pct,
  urgency:critical?"critical":"warn",
  text:"radio core "+pct+"% · "+
   (critical?
    "failing, repair it tonight for 10 scrap at the core":
    "hurt, repair it before the next wave, 10 scrap")};
}
function liveCore(){
 try{
  return coreReadout(window.G?G.coreHP:0,
   window.G?G.coreMax:0,
   window.G?G.phase:"day");
 }catch(e){return {show:false,text:""}}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r79core{position:fixed;left:50%;top:570px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .35s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(213,139,69,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r79core b{color:#d58b45}"+
 "#r79core.critical{border-color:rgba(188,81,70,.85)}"+
 "#r79core.critical b{color:#bc5146}"+
 "@media (max-width:760px){#r79core{top:556px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function coreEl(){
 var el=document.getElementById("r79core");
 if(!el){
  el=document.createElement("div");
  el.id="r79core";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function coreTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveCore();
 var on=S.core&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasCore){S.coreShows++;storePrefs()}
 S.wasCore=!!on;
 var el=coreEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="critical"?"critical":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastCoreHTML){
  el.innerHTML=html;S.lastCoreHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== duplicate slots: identical copies are no backup ===== */
function hashText(str){
 var h=5381;
 for(var i=0;i<str.length;i++)
  h=((h<<5)+h+str.charCodeAt(i))>>>0;
 return h.toString(36)+":"+str.length;
}
function dupReadout(entries){
 if(!Array.isArray(entries)||!entries.length)
  return {ok:false,text:"no save slots found yet"};
 var groups={},order=[];
 entries.forEach(function(e){
  if(!e||!e.hash)return;
  if(!groups[e.hash]){groups[e.hash]=[];order.push(e.hash)}
  groups[e.hash].push(String(e.name||"slot"));
 });
 var dupes=order.filter(function(h){
  return groups[h].length>1});
 if(dupes.length){
  var detail=dupes.map(function(h){
   return groups[h].join(" and ")+" are identical";
  }).join(", ");
  return {ok:true,dupes:dupes.length,
   verdict:"identical slots give no second chance",
   text:"duplicate slots · "+detail+
    " · keep one slot a day behind the others"};
 }
 return {ok:true,dupes:0,
  verdict:"every slot is its own run state",
  text:"duplicate slots · "+entries.length+
   " slots checked, none identical"};
}
function runDup(){
 var slots=[["autosave","deadfrequency.save.auto"],
  ["backup","deadfrequency.save.backup"],
  ["slot 1","deadfrequency.save.1"],
  ["slot 2","deadfrequency.save.2"],
  ["slot 3","deadfrequency.save.3"]];
 var entries=[];
 slots.forEach(function(pair){
  var raw=null;
  try{raw=localStorage.getItem(pair[1])}catch(e){}
  if(!raw)return;
  entries.push({name:pair[0],hash:hashText(raw)});
 });
 var r=dupReadout(entries);
 S.lastDup=r;S.dupChecks++;storePrefs();
 playSample("paper1",.35);
 if(window.toast)
  toast("<b>Duplicate slots.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+
   ".",6800);
 refreshSections();
 return r;
}

/* ===== graphics verdict: what chip the laptop reports ===== */
function gpuReadout(renderer){
 var name=String(renderer||"").trim();
 if(!name)
  return {ok:false,
   text:"graphics · this browser does not report it"};
 var low=name.toLowerCase();
 var kind,verdict;
 if(/swiftshader|llvmpipe|software/.test(low)){
  kind="software";verdict="no real GPU, keep quality low";
 }else if(/apple m|radeon|geforce|rtx|gtx|arc a/.test(low)){
  kind="discrete-or-apple";
  verdict="strong chip, high quality should hold";
 }else if(/intel|iris|uhd|vega|adreno|mali/.test(low)){
  kind="integrated";
  verdict="integrated graphics, medium quality suits it";
 }else{
  kind="unknown";verdict="unrecognised chip, judge by feel";
 }
 var short=name.length>64?name.slice(0,64)+"...":name;
 return {ok:true,kind:kind,verdict:verdict,
  text:"graphics · "+short+" · "+verdict};
}
function runGpu(){
 S.gpuChecks++;storePrefs();
 var name="";
 try{
  var cv=document.createElement("canvas");
  var gl=cv.getContext("webgl2")||
   cv.getContext("webgl");
  if(gl){
   var ext=gl.getExtension(
    "WEBGL_debug_renderer_info");
   name=ext?gl.getParameter(
    ext.UNMASKED_RENDERER_WEBGL):
    gl.getParameter(gl.RENDERER);
  }
 }catch(e){}
 var r=gpuReadout(name);
 S.lastGpu=r;
 playSample("ui-switch7",.3);
 if(window.toast)
  toast("<b>Graphics verdict.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+
   ".",6800);
 refreshSections();
 return r;
}

function copyReport(){
 var a=window.DF79A?DF79A.state():{};
 var b=window.DF79B?DF79B.state():{};
 var text="Dead Frequency round 79 report\n"+
  "Core whisper: "+(a.coreText||"quiet")+
  " ("+(a.coreShows||0)+" shows)\n"+
  "Duplicate slots: "+(a.lastDupText||"not run yet")+
  " ("+(a.dupChecks||0)+" checks)\n"+
  "Graphics verdict: "+
  (a.lastGpuText||"not run yet")+
  " ("+(a.gpuChecks||0)+" checks)\n"+
  "Signal workshop chapter "+
  Math.max(1,b.yardChapter||1)+"/7, "+
  Math.max(0,b.cratesOn||0)+
  "/8 parts crates stacked (electronics)\n"+
  "Ferris wheel parts: "+(b.wheelParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", light bar at chapter 3, bull bar at 6\n"+
  "Access whisper while placing near storage, "+
  "workbench or bed\n"+
  "Local, unpushed. No push.";
 function done(ok){
  if(window.toast)
   toast(ok?"<b>Round 79 report copied.</b>":
    "<b>Copy failed.</b> Clipboard was refused.",3800);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);
}
function refreshSections(){
 try{if(window.DF79&&DF79.refreshSections)
  DF79.refreshSections()}catch(e){}
}
window.DF79A={coreReadout:coreReadout,
 liveCore:liveCore,
 dupReadout:dupReadout,runDup:runDup,
 gpuReadout:gpuReadout,runGpu:runGpu,
 copyReport:copyReport,css:css,
 tick:function(){coreTick()},
 setPrefs:function(p){
  if(!p)return;
  ["core","dup","gpu","sounds","beacon",
   "access","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["coreShows","dupChecks","gpuChecks"].forEach(
   function(k){
   if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var core=liveCore();
  return {core:S.core,dup:S.dup,
   gpu:S.gpu,sounds:S.sounds,
   beacon:S.beacon,access:S.access,kitOn:S.kitOn,
   coreText:core.show?core.text:"quiet",
   coreShows:S.coreShows,
   dupChecks:S.dupChecks,
   lastDupText:S.lastDup?S.lastDup.text:null,
   gpuChecks:S.gpuChecks,
   lastGpuText:S.lastGpu?S.lastGpu.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 79 continued: signal workshop, Ferris wheel,
   truck kit, access whisper. Own helpers, publishes
   DF79B; final block wires panel, save trailer, proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 access:true,kitOn:true,
 yard:null,yardParts:0,yardStages:{},
 yardChapter:-1,crates:[],cratesOn:-1,
 signMat:null,dish:null,beaconMat:null,
 wheel:null,wheelParts:0,wheelLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastAccessHTML:"",lastSoundAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r79")||"null");
 if(p)["sounds","beacon","access","kitOn"].forEach(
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
 var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}
  catch(e){}}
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
 var b=BABYLON.MeshBuilder.CreateBox("r79bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r79cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r79tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;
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
function mast(parent,x,z,h,ironM,amberM){
 var n=stageNode(parent,"r79mast");
 n.position.set(x,0,z);
 segment(n,[-.7,0,-.7],[0,h,0],.07,ironM);
 segment(n,[.7,0,-.7],[0,h,0],.07,ironM);
 segment(n,[-.7,0,.7],[0,h,0],.07,ironM);
 segment(n,[.7,0,.7],[0,h,0],.07,ironM);
 [.3,.55,.8].forEach(function(t){
  var w=1.4*(1-t)+.12;
  bx(n,0,h*t,-w/2,w,.06,.06,ironM);
  bx(n,0,h*t,w/2,w,.06,.06,ironM);
  bx(n,-w/2,h*t,0,.06,.06,w,ironM);
  bx(n,w/2,h*t,0,.06,.06,w,ironM);
 });
 bx(n,0,h+.35,0,1.5,.07,.07,ironM);
 bx(n,0,h+.62,0,1.05,.07,.07,ironM);
 bx(n,0,h+.9,0,.6,.07,.07,ironM);
 cy(n,0,h+1.25,0,.09,.7,ironM,8);
 bx(n,0,h+1.66,0,.2,.2,.2,amberM);
 return n;
}

/* ===== signal workshop: grows by chapter, crates track elec ===== */
function cratesFor(elec){
 var n=Number(elec)||0;
 return n>=60?8:n>=44?7:n>=32?6:n>=22?5:
  n>=14?4:n>=8?3:n>=3?2:n>=1?1:0;
}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r79yard",scene);
 var wood=mat("r79y_wood","#7a5c3a"),
  darkWood=mat("r79y_dwood","#54402a"),
  steel=mat("r79y_steel","#454e4a"),
  iron=mat("r79y_iron","#2e3436"),
  olive=mat("r79y_olive","#596348"),
  cream=mat("r79y_cream","#ddd6c2"),
  amber=mat("r79y_amber","#d58b45"),
  canvas=mat("r79y_canvas","#8a7f63"),
  brick=mat("r79y_brick","#7c4a3a"),
  slate=mat("r79y_slate","#3d5a63");
 bx(g,0,.07,0,15,.14,9.5,
  mat("r79y_gravel","#5c5a52"));
 /* chapter 1: bench hut, one mast, crate row */
 bx(g,-4.6,1.25,-2.4,4.6,2.5,3.2,olive);
 var roof=bx(g,-4.6,2.72,-2.4,5,.16,3.7,iron);
 roof.rotation.x=.08;
 bx(g,-4.6,1.05,-.75,1.1,2.1,.1,darkWood);
 bx(g,-6.1,1.7,-.78,1.2,.9,.08,slate);
 bx(g,-3.1,1.7,-.78,1.2,.9,.08,slate);
 bx(g,-4.6,2.32,-.76,2.6,.42,.06,cream);
 bx(g,-4.6,2.32,-.72,1.5,.22,.04,amber);
 mast(g,4.8,-2.6,5.2,iron,amber);
 bx(g,.6,.8,-2.4,3.2,.14,1.1,wood);
 [[-.8,-2.85],[2,-2.85],[-.8,-1.95],[2,-1.95]]
  .forEach(function(p){
   bx(g,p[0],.4,p[1],.14,.8,.14,darkWood)});
 bx(g,.1,1.02,-2.4,.9,.32,.7,steel);
 bx(g,.1,1.24,-2.4,.6,.14,.5,iron);
 bx(g,1.25,1,-2.4,.7,.26,.6,slate);
 segment(g,[.5,1.2,-2.6],[1.5,2.1,-2.9],.04,iron);
 S.crates=[];
 var spots=[[-6.2,2.9],[-4.4,3.1],[-2.6,2.9],
  [-.8,3.1],[1,2.9],[2.8,3.1],[4.6,2.9],[6.3,3.1]];
 spots.forEach(function(p,i){
  var crate=stageNode(g,"r79crate");
  crate.position.set(p[0],0,p[1]);
  crate.rotation.y=i*.3;
  bx(crate,0,.42,0,.9,.84,.72,i%2?canvas:olive);
  bx(crate,0,.9,0,.96,.12,.78,darkWood);
  bx(crate,0,.55,.38,.46,.3,.04,cream);
  bx(crate,0,.55,.41,.24,.16,.03,amber);
  S.crates.push(crate);
 });
 [[6.6,.6,.2],[-6.8,.5,-.15]].forEach(function(p){
  cy(g,p[0],.55,p[1],1.05,1.1,steel,12);
  cy(g,p[0],1.14,p[1],1.12,.09,iron,12);
 });
 /* chapter 2: second mast, cable drums, rack */
 var st2=stageNode(g,"r79yard_ch2");
 mast(st2,-.6,-3.1,6.6,iron,amber);
 segment(st2,[-.6,7.6,-3.1],[4.8,6.6,-2.6],.035,iron);
 segment(st2,[-.6,7.1,-3.1],[-4.6,3,-2.4],.035,iron);
 [[2.6,.4],[4.1,.2]].forEach(function(p,i){
  var drum=cy(st2,p[0],.62,p[1],1.24,.8,
   i?darkWood:wood,14);
  drum.rotation.x=Math.PI/2;
  var wrap=cy(st2,p[0],.62,p[1],.92,.86,iron,14);
  wrap.rotation.x=Math.PI/2;
 });
 bx(st2,-6.3,1.1,.9,.1,2.2,2.6,darkWood);
 for(var si=0;si<4;si++){
  bx(st2,-6.05,.45+si*.48,.9,.5,.1,2.2,wood);
  bx(st2,-6.05,.68+si*.48,.35,.42,.36,.8,
   si%2?steel:slate);
  bx(st2,-6.05,.68+si*.48,1.45,.42,.36,.8,
   si%2?olive:canvas);
 }
 S.yardStages[2]=st2;
 /* chapter 3: canopy, banner, turning dish */
 var st3=stageNode(g,"r79yard_ch3");
 [[-6.8,-4.1],[6.8,-4.1],[-6.8,4.1],[6.8,4.1],
  [0,-4.1],[0,4.1]].forEach(function(p){
   bx(st3,p[0],1.9,p[1],.18,3.8,.18,darkWood)});
 var canopy=bx(st3,0,3.95,0,14.6,.12,9.2,olive);
 canopy.rotation.x=.05;
 for(var rb=0;rb<10;rb++)
  bx(st3,-6.5+rb*1.45,4.06,0,.12,.09,9.2,iron);
 bx(st3,0,3.25,4.55,5.6,.95,.07,cream);
 bx(st3,0,3.25,4.62,2.8,.5,.04,slate);
 bx(st3,0,3.25,4.66,1.2,.26,.03,amber);
 cy(st3,6.1,1.1,-3.2,.34,2.2,steel,10);
 S.dish=stageNode(st3,"r79dish");
 S.dish.position.set(6.1,2.6,-3.2);
 var bowl=cy(S.dish,0,0,0,2.3,.5,cream,16,.7);
 bowl.rotation.x=.7;
 segment(S.dish,[0,.1,.1],[0,.85,.75],.05,iron);
 bx(S.dish,0,.92,.8,.26,.26,.26,amber);
 S.yardStages[3]=st3;
 /* chapter 4: lit sign, lamp post, third mast */
 var st4=stageNode(g,"r79yard_ch4");
 bx(st4,7.4,2.2,4.4,.16,4.4,.16,darkWood);
 S.signMat=mat("r79y_sign","#f2d49a","#000000");
 bx(st4,7.4,4.15,4.4,2.5,1,.1,S.signMat);
 bx(st4,7.4,4.15,4.48,1.7,.55,.04,slate);
 bx(st4,7.4,4.72,4.4,2.7,.12,.2,iron);
 cy(st4,-7.3,1.8,4.5,.15,3.6,iron,10);
 segment(st4,[-7.3,3.5,4.5],[-6.6,3.5,4.5],.06,iron);
 bx(st4,-6.55,3.2,4.5,.34,.46,.34,S.signMat);
 mast(st4,2.2,-3.4,8.2,iron,amber);
 segment(st4,[2.2,9.2,-3.4],[-.6,7.6,-3.1],.035,iron);
 S.yardStages[4]=st4;
 /* chapter 5: beacon tower, flag, battery bank */
 var st5=stageNode(g,"r79yard_ch5");
 bx(st5,-6.4,2.6,-3.4,1.4,5.2,1.4,brick);
 bx(st5,-6.4,5.35,-3.4,1.7,.3,1.7,iron);
 S.beaconMat=mat("r79y_beacon","#e8a08a","#000000");
 bx(st5,-6.4,5.95,-3.4,.62,.8,.62,S.beaconMat);
 bx(st5,-6.4,6.45,-3.4,.8,.16,.8,iron);
 bx(st5,-6.4,3.4,-2.66,.7,1.1,.08,slate);
 bx(st5,6.9,3,3.9,.14,6,.14,darkWood);
 var flag=stageNode(st5,"r79flag");
 flag.position.set(6.9,5.6,3.9);
 bx(flag,.85,0,0,1.7,.85,.05,slate);
 bx(flag,.85,0,.04,.8,.4,.03,amber);
 S.flag=flag;
 for(var bi=0;bi<4;bi++){
  bx(st5,-2.4+bi*1.15,.55,1.6,1,1.1,.8,iron);
  bx(st5,-2.4+bi*1.15,1.16,1.6,.7,.1,.5,amber);
  bx(st5,-2.4+bi*1.15,.75,2.02,.5,.3,.04,cream);
 }
 segment(st5,[-2.9,1.25,1.6],[.9,1.25,1.6],.05,steel);
 S.yardStages[5]=st5;
 g.position.set(-14,0,38);
 g.rotation.y=-.35;
 finish(g);
 S.yard=g;
 refreshYard();
}
function refreshYard(forceElec,forceChapter){
 if(!S.yard)return {parts:0,crates:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var elec=forceElec!=null?forceElec:resNow("elec");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);
 });
 var crates=cratesFor(elec);
 S.crates.forEach(function(t,i){
  t.setEnabled(i<crates)});
 S.yardChapter=chapter;S.cratesOn=crates;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,crates:crates,
  chapter:chapter};
}
function yardTick(now){
 if(S.signMat)
  S.signMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.yardChapter>=4)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 var blink=isDark()&&!extrasOff()&&S.beacon&&
  (Math.floor(now/2000)%2===0);
 if(S.beaconMat)
  S.beaconMat.emissiveColor=blink&&S.yardChapter>=5?
   new BABYLON.Color3(.9,.4,.28):
   new BABYLON.Color3(0,0,0);
 if(S.wheelLampMat)
  S.wheelLampMat.emissiveColor=
   isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/2600)%2===0)?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 if(reducedMotion()||extrasOff())return;
 if(S.dish&&S.yardChapter>=3)
  S.dish.rotation.y=Math.sin(now*.00022)*.9;
 if(S.flag&&S.yardChapter>=5)
  S.flag.rotation.y=Math.sin(now*.0011)*.16;
}
function yardSoundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var d=Math.hypot(PL.x+14,PL.z-38);
 var now=Date.now();
 if(d<16&&now-S.lastSoundAt>20000){
  S.lastSoundAt=now;
  playSample("static",clamp(.26-d*.012,.04,.26));
 }
}

/* ===== derelict Ferris wheel: eastern horizon ===== */
function buildWheel(){
 if(S.wheel||!window.scene)return;
 var g=new BABYLON.TransformNode("r79wheel",scene);
 var steel=mat("r79w_steel","#5a6468"),
  iron=mat("r79w_iron","#2e3436"),
  rust=mat("r79w_rust","#7c4a3a"),
  olive=mat("r79w_olive","#596348"),
  cream=mat("r79w_cream","#c9c2ae"),
  amber=mat("r79w_amber","#d58b45"),
  sand=mat("r79w_sand","#7d7460"),
  moss=mat("r79w_moss","#596348");
 bx(g,0,.5,0,64,1,34,sand);
 var cy0=26,R=21;
 var rim=tor(g,0,cy0,0,R*2,.55,steel);
 var rim2=tor(g,0,cy0,2.4,R*2,.4,rust);
 var hub=cy(g,0,cy0,1.2,2.6,4.4,iron,14);
 hub.rotation.x=Math.PI/2;
 bx(g,0,cy0,3.6,1.4,1.4,.5,amber);
 for(var i=0;i<12;i++){
  var a=i/12*Math.PI*2;
  var x=Math.cos(a)*R,y=cy0+Math.sin(a)*R;
  segment(g,[0,cy0,0],[x,y,0],.3,i%3?steel:rust);
  segment(g,[0,cy0,2.4],[x,y,2.4],.22,iron);
  if(i%2===0)
   segment(g,[x,y,0],[x,y,2.4],.24,iron);
  /* cabins hang below rim points, two missing */
  if(i===4||i===9)continue;
  var cab=stageNode(g,"r79cabin");
  cab.position.set(x,y,1.2);
  segment(cab,[0,0,0],[0,-1.7,0],.16,iron);
  bx(cab,0,-2.9,0,2.7,2.3,2.2,
   i%3===0?rust:i%3===1?olive:cream);
  bx(cab,0,-1.68,0,3,.28,2.5,iron);
  bx(cab,0,-2.75,1.13,2,.95,.07,
   mat("r79w_glass"+i,"#3d5a63"));
  bx(cab,0,-3.85,0,2.4,.24,1.9,iron);
 }
 /* snapped spoke and fallen cabin */
 segment(g,[0,cy0,0],[Math.cos(2.4)*13,
  cy0+Math.sin(2.4)*13,0],.3,rust);
 var fallen=bx(g,13,1.5,7,2.7,2.3,2.2,rust,.6);
 fallen.rotation.z=.5;
 bx(g,10.5,.8,9.5,3,.3,2.5,iron,.9);
 /* A-frame supports, one leg buckled */
 segment(g,[-13,0,-2],[0,cy0,0],.85,steel);
 segment(g,[13,0,-2],[0,cy0,0],.85,steel);
 segment(g,[-13,0,4.4],[0,cy0,2.4],.7,iron);
 segment(g,[13,0,4.4],[7,13,3.4],.7,rust);
 segment(g,[7,13,3.4],[0,cy0,2.4],.55,iron);
 bx(g,-13,1,-2,4,2,4,iron);
 bx(g,13,1,-2,4,2,4,iron);
 bx(g,-13,1,4.4,3.4,2,3.4,iron);
 bx(g,13,1,4.4,3.4,2,3.4,iron);
 segment(g,[-13,6,-2],[13,6,-2],.3,iron);
 segment(g,[-8.5,15,-1.2],[8.5,15,-1.2],.26,iron);
 /* loading platform, ticket booth, queue rails */
 bx(g,0,1.1,10,16,2.2,7,olive);
 bx(g,0,2.35,10,16.6,.3,7.6,iron);
 bx(g,-9.5,2.2,11,3.6,4.4,3.4,cream);
 var boothRoof=bx(g,-9.5,4.65,11,4.2,.35,4,rust);
 boothRoof.rotation.z=.06;
 bx(g,-9.5,2.9,12.75,2.4,1.3,.08,
  mat("r79w_boothglass","#3d5a63"));
 bx(g,-9.5,4.05,12.78,2.8,.55,.06,amber);
 for(var qi=0;qi<6;qi++){
  bx(g,4+qi*2.2,1.6,15.5,.14,2.2,.14,iron);
 }
 segment(g,[4,2.6,15.5],[15,2.6,15.5],.08,steel);
 segment(g,[4,1.7,15.5],[15,1.7,15.5],.08,steel);
 for(var si=0;si<8;si++)
  bx(g,-20+si*5.6,.8,13+(si%2)*3,2.6,1.6,2.1,
   moss,si*.65);
 cy(g,0,cy0+R+2.6,1.2,.16,4.6,iron,8);
 S.wheelLampMat=mat("r79w_beacon","#e8a08a","#000000");
 bx(g,0,cy0+R+5.2,1.2,.6,.75,.6,S.wheelLampMat);
 bx(g,0,cy0+R+5.7,1.2,.8,.15,.8,iron);
 g.position.set(158,0,-34);
 g.rotation.y=-.85;
 finish(g);
 S.wheel=g;
 S.wheelParts=g.getChildMeshes().length;
}

/* ===== truck light bar, bull bar, tow hooks ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r79kit",scene);
 g.parent=truck;
 var steel=mat("r79t_steel","#454e4a"),
  iron=mat("r79t_iron","#2e3436"),
  olive=mat("r79t_olive","#596348"),
  amber=mat("r79t_amber","#d58b45"),
  cream=mat("r79t_cream","#ddd6c2");
 /* chapter 3: roof light bar */
 var st3=stageNode(g,"r79kit_ch3");
 bx(st3,0,2.62,1.05,1.9,.13,.3,iron);
 [-.78,-.27,.27,.78].forEach(function(x,i){
  bx(st3,x,2.62,1.24,.42,.3,.14,steel);
  bx(st3,x,2.62,1.33,.34,.22,.05,
   i%2?amber:cream);
 });
 [-.82,.82].forEach(function(x){
  segment(st3,[x,2.28,.92],[x,2.58,1.05],.06,iron);
  bx(st3,x,2.24,.9,.2,.1,.3,iron);
 });
 segment(st3,[.95,2.55,1.0],[.98,1.6,.7],.04,iron);
 bx(st3,0,2.78,1.05,1.2,.07,.2,olive);
 S.kitStages[3]=st3;
 /* chapter 6: bull bar and tow hooks */
 var st6=stageNode(g,"r79kit_ch6");
 [-.72,.72].forEach(function(x){
  segment(st6,[x,.32,2.18],[x,1.28,2.34],.11,steel);
  segment(st6,[x,.32,2.18],[x*.8,.3,1.9],.09,iron);
 });
 segment(st6,[-.72,1.28,2.34],[.72,1.28,2.34],.11,steel);
 segment(st6,[-.72,.82,2.27],[.72,.82,2.27],.09,steel);
 segment(st6,[-.72,.4,2.2],[.72,.4,2.2],.09,iron);
 [-.36,0,.36].forEach(function(x){
  segment(st6,[x,.4,2.2],[x,1.28,2.34],.07,iron);
 });
 bx(st6,0,1.42,2.36,.9,.16,.08,olive);
 bx(st6,0,1.42,2.41,.5,.09,.04,amber);
 [-.5,.5].forEach(function(x){
  var hook=tor(st6,x,.24,2.24,.3,.06,amber);
  hook.rotation.x=.5;
  bx(st6,x,.42,2.18,.16,.2,.1,iron);
 });
 [-1,1].forEach(function(side){
  bx(st6,side*1.02,1.05,1.95,.07,.5,.7,steel);
  bx(st6,side*1.06,1.05,1.95,.04,.3,.46,iron);
 });
 S.kitStages[6]=st6;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,lightbar:false,bullbar:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[3])
  S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[6])
  S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  lightbar:chapter>=3,bullbar:chapter>=6,
  chapter:chapter};
}

/* ===== access whisper while placing ===== */
var ACCESS_TYPES={storage:"storage crate",
 workbench:"workbench",bed:"bed",
 kitchen:"kitchen",medbay:"med bay"};
function accessReadout(x,z,list,selfType){
 if(!Array.isArray(list))return null;
 if(ACCESS_TYPES[selfType])return null;
 var best=null;
 list.forEach(function(s){
  if(!s||!ACCESS_TYPES[s.type])return;
  var dist=Math.hypot((Number(x)||0)-
   (Number(s.x)||0),(Number(z)||0)-
   (Number(s.z)||0));
  if(dist<2.6&&(!best||dist<best.dist))
   best={dist:dist,label:ACCESS_TYPES[s.type]};
 });
 if(!best)return null;
 var rounded=Math.round(best.dist*10)/10;
 return {band:best.dist<1.4?"blocking":"close",
  dist:rounded,label:best.label,
  text:"access · "+rounded+"m from the "+
   best.label+", "+
   (best.dist<1.4?"this would block using it":
    "leave room to stand and use it")};
}
function accessEl(){
 var el=document.getElementById("r79access");
 if(!el){
  el=document.createElement("div");
  el.id="r79access";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(672px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function accessTick(){
 var el=accessEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.access&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var list=window.DF&&DF.structures?DF.structures:[];
 var r=accessReadout(ghost.x,ghost.z,list,ghost.type);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.band==="blocking"?"#bc5146":"#d58b45")+
  "'>Access</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastAccessHTML){
  el.innerHTML=html;S.lastAccessHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  yardTick(now||performance.now());
  if(S.frame%3===0)accessTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF78&&
      DF78.state().ready))
  return;
 S.ready=true;
 buildYard();buildWheel();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.yard)buildYard();
   if(!S.wheel)buildWheel();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();
   yardSoundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF79B={
 refreshYard:refreshYard,cratesFor:cratesFor,
 refreshKit:refreshKit,
 accessReadout:accessReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","access","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   yard:!!S.yard,yardParts:S.yardParts,
   yardChapter:S.yardChapter,cratesOn:S.cratesOn,
   wheel:!!S.wheel,wheelParts:S.wheelParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 79 wiring: panel section, R79 save trailer, proof. */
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
 try{return window.DF79A?DF79A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF79B?DF79B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R79 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~",
 "~R74~","~R75~","~R76~","~R77~","~R78~","~R79~"];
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
 var tail=code.split("~R79~");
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
 return "<div id='"+idPrefix+"79' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>CORE WHISPER · SIGNAL WORKSHOP "+
  "· FERRIS WHEEL · ROUND 79</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Core whisper "+(a.core?"ON":"OFF")+
  " · "+esc(a.coreText||"quiet")+"<br>"+
  "Duplicate slots · "+
  esc(a.lastDupText||"not run yet")+
  " ("+(a.dupChecks||0)+" checks)<br>"+
  "Graphics verdict · "+
  esc(a.lastGpuText||"not run yet")+
  " ("+(a.gpuChecks||0)+" checks)<br>"+
  "Signal workshop chapter "+
  Math.max(1,b.yardChapter||1)+"/7 · "+
  Math.max(0,b.cratesOn||0)+
  "/8 parts crates stacked (electronics)<br>"+
  "Derelict Ferris wheel eastern horizon · "+
  (b.wheelParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, light bar at chapter 3, bull bar "+
  "at 6, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Access whisper "+(a.access?"ON":"OFF")+
  " while placing near storage, workbench or bed<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r79='core'>Core whisper "+
  (a.core?"off":"on")+"</button>"+
  "<button data-r79='runDup'>Check duplicate slots</button>"+
  "<button data-r79='runGpu'>Check graphics</button>"+
  "<button data-r79='sounds'>Workshop static "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r79='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r79='access'>Access whisper "+
  (a.access?"off":"on")+"</button>"+
  "<button data-r79='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r79='copyreport'>Copy round 79 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r79]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r79");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="runDup"){
     if(window.DF79A)DF79A.runDup();
     return;
    }
    if(act==="runGpu"){
     if(window.DF79A)DF79A.runGpu();
     return;
    }
    if(act==="copyreport"){
     if(window.DF79A)DF79A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF79A)DF79A.setPrefs(next);
    if(window.DF79B)DF79B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"79"))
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
   var old=c.querySelector("#"+pair[1]+"79");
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

/* ===== R79 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,core:!!a.core,dup:!!a.dup,
  gpu:!!a.gpu,sounds:!!a.sounds,
  beacon:!!a.beacon,access:!!a.access,
  kitOn:!!a.kitOn,
  coreShows:a.coreShows||0,
  dupChecks:a.dupChecks||0,
  gpuChecks:a.gpuChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF79A)DF79A.setPrefs(data);
 if(window.DF79B)DF79B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF78&&DF78.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R79~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R79~");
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
     "Round 79 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF78&&
      DF78.state().ready&&window.DF79A&&window.DF79B&&
      DF79B.state().ready))
  return;
 S.ready=true;
 if(window.DF79A)DF79A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF79A)DF79A.tick();
  }catch(e){S.errors++}
 },400);
 if(/proof=playtest79/.test(location.search+location.hash))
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
 step("core-whisper",function(){
  var hurt=DF79A.coreReadout(140,350,"dusk");
  var failing=DF79A.coreReadout(70,350,"night");
  var day=DF79A.coreReadout(70,350,"day");
  var sound=DF79A.coreReadout(240,350,"night");
  return hurt.show&&hurt.pct===40&&
   hurt.urgency==="warn"&&failing.show&&
   failing.pct===20&&
   failing.urgency==="critical"&&
   !day.show&&!sound.show?
   hurt.text+" | "+failing.text+
   "; silent by day and while sound":false;
 });
 step("signal-workshop",function(){
  var f1=DF79B.refreshYard(0,1);
  var f3=DF79B.refreshYard(22,3);
  var f5=DF79B.refreshYard(60,5);
  DF79B.refreshYard();
  return f1.crates===0&&f3.crates===5&&
   f5.crates===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   "crates 0, 5, 8 with electronics; second mast, "+
   "canopy and dish, lit sign, third mast, beacon "+
   "tower by chapter; parts "+f1.parts+" to "+
   f3.parts+" to "+f5.parts:false;
 });
 step("ferris-wheel",function(){
  var b=DF79B.state();
  return b.wheel&&b.wheelParts>=90?
   b.wheelParts+" parts eastern horizon, rim, "+
   "spokes, cabins, snapped support, beacon":false;
 });
 step("duplicate-slots",function(){
  var clean=DF79A.dupReadout([
   {name:"autosave",hash:"a:10"},
   {name:"slot 1",hash:"b:12"}]);
  var dup=DF79A.dupReadout([
   {name:"autosave",hash:"a:10"},
   {name:"backup",hash:"a:10"},
   {name:"slot 2",hash:"c:9"}]);
  var none=DF79A.dupReadout([]);
  return clean.ok&&clean.dupes===0&&
   dup.dupes===1&&
   clean.verdict!==dup.verdict&&!none.ok?
   clean.text+" | "+dup.text:false;
 });
 step("graphics-verdict",function(){
  var strong=DF79A.gpuReadout(
   "ANGLE (Apple, ANGLE Metal Renderer: Apple M2)");
  var integ=DF79A.gpuReadout(
   "ANGLE (Intel, Intel(R) Iris(R) Xe Graphics)");
  var soft=DF79A.gpuReadout("SwiftShader Device");
  var none=DF79A.gpuReadout("");
  return strong.ok&&strong.kind==="discrete-or-apple"&&
   integ.kind==="integrated"&&
   soft.kind==="software"&&
   strong.verdict!==integ.verdict&&!none.ok?
   strong.text+" | "+integ.text:false;
 });
 step("truck-kit",function(){
  var t1=DF79B.refreshKit(1);
  var t3=DF79B.refreshKit(3);
  var t6=DF79B.refreshKit(6);
  DF79B.refreshKit();
  var b=DF79B.state();
  return b.kit&&b.kitParts>=24&&
   !t1.lightbar&&t3.lightbar&&!t3.bullbar&&
   t6.bullbar&&
   t6.parts>t3.parts&&t3.parts>t1.parts?
   b.kitParts+" parts on the truck; light bar at "+
   "chapter 3, bull bar and tow hooks at 6":
   false;
 });
 step("access-whisper",function(){
  var list=[{type:"storage",x:4,z:7},
   {type:"wall",x:4,z:5}];
  var far=DF79B.accessReadout(10,-3,list,"wall");
  var close=DF79B.accessReadout(4,4.8,list,"wall");
  var block=DF79B.accessReadout(4,6,list,"wall");
  var self=DF79B.accessReadout(4,6,list,"storage");
  return far===null&&close.band==="close"&&
   close.dist===2.2&&block.band==="blocking"&&
   block.dist===1&&self===null?
   close.text+" | "+block.text+
   "; silent past 2.6m and for storage itself":false;
 });
 step("export-chain-r79",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R79 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r79proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 79 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 79\n"+
  JSON.stringify(DF79.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF79={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   core:a.core,coreText:a.coreText,
   coreShows:a.coreShows,
   dupChecks:a.dupChecks,
   lastDupText:a.lastDupText,
   gpuChecks:a.gpuChecks,
   lastGpuText:a.lastGpuText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,cratesOn:b.cratesOn,
   wheel:b.wheel,wheelParts:b.wheelParts,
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
/* Round 80: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the dawn whisper. Only in the last
     ninety seconds of night, one slim plate counts
     down to first light so a new keeper knows the
     horde is nearly spent and repairs can wait.
     Silent all day, all dusk and most of the night.
   - Save: day-gap check. One button compares the day
     stamped on every slot and flags an autosave that
     has fallen days behind a manual slot, because
     loading it would quietly roll the run back.
   - Laptop: cores readout. Reads the thread count
     and memory hint the browser reports and turns
     them into one plain quality verdict for the
     laptop in front of you. Nothing auto-retunes.
   - Upgrades visible: a barter exchange east of the
     base grows a second stall, lit sign, strongbox
     cage and beacon by chapter; trade crates
     multiply with caps on hand, so wealth reads
     from the road.
   - World: a derelict reservoir dam on the eastern
     horizon, arc wall, spillway, sluice gates,
     intake tower and a beacon that blinks at dusk.
   - Vehicle: cab-roof solar panel at chapter 4;
     tailgate table and rear work lights at chapter 7.
   - Building: a core-clearance whisper while placing,
     shown only when the ghost crowds the radio core
     closely enough to block reaching and repairing it.
   - Atmosphere: recorded metal clinks near the barter
     exchange, recorded wind at the dam. No synth,
     no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 dawn:true,gap:true,cores:true,
 sounds:true,beacon:true,clear:true,kitOn:true,
 dawnShows:0,gapChecks:0,coreChecks:0,
 lastGap:null,lastCores:null,
 wasDawn:false,lastDawnHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r80")||"null");
 if(p){
  ["dawn","gap","cores","sounds","beacon",
   "clear","kitOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["dawnShows","gapChecks","coreChecks"].forEach(
   function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r80",
  JSON.stringify({dawn:S.dawn,gap:S.gap,
   cores:S.cores,sounds:S.sounds,
   beacon:S.beacon,clear:S.clear,kitOn:S.kitOn,
   dawnShows:S.dawnShows,
   gapChecks:S.gapChecks,
   coreChecks:S.coreChecks}))}
 catch(e){}
}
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

/* ===== dawn whisper: last ninety seconds of night ===== */
function dawnReadout(phase,phaseT){
 if(phase!=="night")return {show:false,text:""};
 var t=Number(phaseT);
 if(!isFinite(t)||t>90||t<0)
  return {show:false,text:""};
 var secs=Math.max(5,Math.round(t/5)*5);
 var imminent=t<=30;
 return {show:true,secs:secs,
  urgency:imminent?"imminent":"near",
  text:imminent?
   "dawn breaking · finish the fight, then repair and loot":
   "dawn in about "+secs+"s · "+
   "hold the line, repairs wait for light"};
}
function liveDawn(){
 try{
  return dawnReadout(window.G?G.phase:"",
   window.G?G.phaseT:0);
 }catch(e){return {show:false,text:""}}
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r80dawn{position:fixed;left:50%;top:584px;"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .35s;white-space:nowrap;"+
 "background:rgba(20,22,20,.84);"+
 "border:1px solid rgba(184,201,191,.45);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r80dawn b{color:#b8c9bf}"+
 "#r80dawn.imminent{border-color:rgba(213,139,69,.8)}"+
 "#r80dawn.imminent b{color:#d58b45}"+
 "@media (max-width:760px){#r80dawn{top:570px;"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function dawnEl(){
 var el=document.getElementById("r80dawn");
 if(!el){
  el=document.createElement("div");
  el.id="r80dawn";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function dawnTick(){
 var playing=!!(window.G&&G.playing);
 var r=liveDawn();
 var on=S.dawn&&playing&&r.show&&
  !G.sheetOpen&&!G.modalOpen;
 if(on&&!S.wasDawn){S.dawnShows++;storePrefs()}
 S.wasDawn=!!on;
 var el=dawnEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.urgency==="imminent"?"imminent":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastDawnHTML){
  el.innerHTML=html;S.lastDawnHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== day-gap check: slots stamped days apart ===== */
function gapReadout(entries){
 var rows=(Array.isArray(entries)?entries:[])
  .map(function(e){
   return {name:String(e&&e.name||"slot"),
    day:Number(e&&e.day)||0};
  }).filter(function(r){return r.day>0});
 if(!rows.length)
  return {ok:false,text:"no dated save slots found yet"};
 var maxDay=0,minDay=Infinity,auto=null,top=null;
 rows.forEach(function(r){
  if(r.day>maxDay){maxDay=r.day;top=r}
  if(r.day<minDay)minDay=r.day;
  if(r.name==="autosave")auto=r;
 });
 var spread=maxDay-minDay;
 var detail=rows.map(function(r){
  return r.name+" day "+r.day}).join(", ");
 var verdict;
 if(spread===0)
  verdict="every slot sits on day "+maxDay;
 else if(auto&&maxDay-auto.day>=2)
  verdict="autosave is "+(maxDay-auto.day)+
   " days behind "+top.name+
   ", loading it rolls the run back";
 else if(spread>=3)
  verdict="slots span "+spread+
   " days, the oldest is a rollback or dead weight";
 else
  verdict="slots within "+spread+
   (spread===1?" day":" days")+", a sane spread";
 return {ok:true,spread:spread,maxDay:maxDay,
  minDay:minDay,verdict:verdict,
  text:"day gap · "+detail+" · "+verdict};
}
function runGap(){
 var slots=[["autosave","deadfrequency.save.auto"],
  ["backup","deadfrequency.save.backup"],
  ["slot 1","deadfrequency.save.1"],
  ["slot 2","deadfrequency.save.2"],
  ["slot 3","deadfrequency.save.3"]];
 var entries=[];
 slots.forEach(function(pair){
  var raw=null;
  try{raw=localStorage.getItem(pair[1])}catch(e){}
  if(!raw)return;
  var day=0;
  try{
   var rec=JSON.parse(raw);
   if(rec&&typeof rec==="object")
    day=Number(rec.day)||0;
  }catch(e){}
  entries.push({name:pair[0],day:day});
 });
 var r=gapReadout(entries);
 S.lastGap=r;S.gapChecks++;storePrefs();
 playSample("paper2",.35);
 if(window.toast)
  toast("<b>Day gap.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+
   ".",6800);
 refreshSections();
 return r;
}

/* ===== cores readout: threads and memory the laptop reports ===== */
function coresReadout(cores,memGB){
 var n=Math.round(Number(cores)||0);
 if(n<=0)
  return {ok:false,
   text:"laptop cores · this browser does not report them"};
 var verdict=n>=8?
   "plenty of threads, high quality has headroom":
  n>=4?"solid laptop threads, medium to high should hold":
  "few threads, keep quality medium or low";
 var mem=Number(memGB)||0;
 var memText=mem>=8?"8GB+ RAM reported":
  mem>=4?mem+"GB RAM reported":
  mem>0?mem+"GB RAM reported, keep textures modest":
  "RAM not reported";
 return {ok:true,cores:n,memGB:mem||null,
  verdict:verdict,
  text:"laptop cores · "+n+" threads · "+
   memText+" · "+verdict};
}
function runCores(){
 S.coreChecks++;storePrefs();
 var r=coresReadout(
  navigator.hardwareConcurrency,
  navigator.deviceMemory);
 S.lastCores=r;
 playSample("ui-switch13",.3);
 if(window.toast)
  toast("<b>Laptop cores.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+
   ".",6800);
 refreshSections();
 return r;
}

function copyReport(){
 var a=window.DF80A?DF80A.state():{};
 var b=window.DF80B?DF80B.state():{};
 var text="Dead Frequency round 80 report\n"+
  "Dawn whisper: "+(a.dawnText||"quiet")+
  " ("+(a.dawnShows||0)+" shows)\n"+
  "Day gap: "+(a.lastGapText||"not run yet")+
  " ("+(a.gapChecks||0)+" checks)\n"+
  "Laptop cores: "+
  (a.lastCoresText||"not run yet")+
  " ("+(a.coreChecks||0)+" checks)\n"+
  "Barter exchange chapter "+
  Math.max(1,b.yardChapter||1)+"/7, "+
  Math.max(0,b.cratesOn||0)+
  "/8 trade crates stacked (caps)\n"+
  "Reservoir dam parts: "+(b.damParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", solar panel at chapter 4, tailgate table at 7\n"+
  "Core-clearance whisper while placing near "+
  "the radio core\n"+
  "Local, unpushed. No push.";
 function done(ok){
  if(window.toast)
   toast(ok?"<b>Round 80 report copied.</b>":
    "<b>Copy failed.</b> Clipboard was refused.",3800);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);
}
function refreshSections(){
 try{if(window.DF80&&DF80.refreshSections)
  DF80.refreshSections()}catch(e){}
}
window.DF80A={dawnReadout:dawnReadout,
 liveDawn:liveDawn,
 gapReadout:gapReadout,runGap:runGap,
 coresReadout:coresReadout,runCores:runCores,
 copyReport:copyReport,css:css,
 tick:function(){dawnTick()},
 setPrefs:function(p){
  if(!p)return;
  ["dawn","gap","cores","sounds","beacon",
   "clear","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["dawnShows","gapChecks","coreChecks"].forEach(
   function(k){
   if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  storePrefs();
 },
 state:function(){
  var dawn=liveDawn();
  return {dawn:S.dawn,gap:S.gap,
   cores:S.cores,sounds:S.sounds,
   beacon:S.beacon,clear:S.clear,kitOn:S.kitOn,
   dawnText:dawn.show?dawn.text:"quiet",
   dawnShows:S.dawnShows,
   gapChecks:S.gapChecks,
   lastGapText:S.lastGap?S.lastGap.text:null,
   coreChecks:S.coreChecks,
   lastCoresText:S.lastCores?S.lastCores.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 80 continued: barter exchange, reservoir dam,
   truck kit, core-clearance whisper. Own helpers,
   publishes DF80B; final block wires panel, save
   trailer, proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 clear:true,kitOn:true,
 yard:null,yardParts:0,yardStages:{},
 yardChapter:-1,crates:[],cratesOn:-1,
 signMat:null,flag:null,bell:null,beaconMat:null,
 dam:null,damParts:0,damLampMat:null,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastClearHTML:"",lastSoundAt:0,lastDamAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r80")||"null");
 if(p)["sounds","beacon","clear","kitOn"].forEach(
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
 var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}
  catch(e){}}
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
 var b=BABYLON.MeshBuilder.CreateBox("r80bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r80cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r80tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;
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
function stall(parent,x,z,wood,darkWood,olive,cream,
 amber,iron,flip){
 var n=stageNode(parent,"r80stall");
 n.position.set(x,0,z);
 if(flip)n.rotation.y=Math.PI;
 bx(n,0,.55,.9,4.4,1.1,.9,wood);
 bx(n,0,1.16,.9,4.7,.12,1.15,darkWood);
 bx(n,0,.62,1.38,3.4,.5,.06,cream);
 bx(n,0,.62,1.42,1.7,.24,.04,amber);
 [[-2.1,-.6],[2.1,-.6],[-2.1,1.5],[2.1,1.5]]
  .forEach(function(p){
   bx(n,p[0],1.6,p[1],.16,3.2,.16,darkWood)});
 var roof=bx(n,0,3.32,.45,5,.14,3.1,olive);
 roof.rotation.x=.1;
 for(var i=0;i<5;i++)
  bx(n,-2+i,1.42,.75,.62,.4,.62,
   i%2?cream:amber);
 bx(n,-1.5,1.95,-.55,3.6,.1,.7,wood);
 for(var j=0;j<4;j++)
  bx(n,-2.9+j*.95,2.2,-.55,.55,.42,.5,
   j%2?olive:cream);
 segment(n,[-2.1,3.1,1.5],[2.1,3.1,1.5],.05,iron);
 return n;
}

/* ===== barter exchange: grows by chapter, crates track caps ===== */
function cratesFor(caps){
 var n=Number(caps)||0;
 return n>=180?8:n>=130?7:n>=95?6:n>=65?5:
  n>=42?4:n>=26?3:n>=14?2:n>=5?1:0;
}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r80yard",scene);
 var wood=mat("r80y_wood","#7a5c3a"),
  darkWood=mat("r80y_dwood","#54402a"),
  steel=mat("r80y_steel","#454e4a"),
  iron=mat("r80y_iron","#2e3436"),
  olive=mat("r80y_olive","#596348"),
  cream=mat("r80y_cream","#ddd6c2"),
  amber=mat("r80y_amber","#d58b45"),
  canvas=mat("r80y_canvas","#8a7f63"),
  brick=mat("r80y_brick","#7c4a3a"),
  slate=mat("r80y_slate","#3d5a63");
 bx(g,0,.07,0,16,.14,10.5,
  mat("r80y_gravel","#5c5a52"));
 /* chapter 1: one stall, balance scale, crate row */
 stall(g,-3.6,-2.2,wood,darkWood,olive,cream,
  amber,iron,false);
 cy(g,2.4,.5,-2.6,.5,1,iron,10);
 segment(g,[2.4,1,-2.6],[2.4,2.5,-2.6],.07,iron);
 segment(g,[1.45,2.42,-2.6],[3.35,2.58,-2.6],.05,steel);
 [[1.45,2.42],[3.35,2.58]].forEach(function(p){
  segment(g,[p[0],p[1],-2.6],[p[0],p[1]-.45,-2.6],
   .03,iron);
  cy(g,p[0],p[1]-.52,-2.6,.78,.08,amber,14,.5);
 });
 bx(g,2.4,2.72,-2.6,.22,.22,.22,amber);
 S.crates=[];
 var spots=[[-6.6,3.2],[-4.8,3.4],[-3,3.2],
  [-1.2,3.4],[.6,3.2],[2.4,3.4],[4.2,3.2],[6,3.4]];
 spots.forEach(function(p,i){
  var crate=stageNode(g,"r80crate");
  crate.position.set(p[0],0,p[1]);
  crate.rotation.y=i*.28;
  bx(crate,0,.42,0,.92,.84,.74,i%2?canvas:wood);
  bx(crate,0,.9,0,.98,.12,.8,darkWood);
  bx(crate,0,.55,.39,.48,.3,.04,cream);
  bx(crate,0,.55,.42,.26,.16,.03,amber);
  S.crates.push(crate);
 });
 [[6.8,-.4],[-7.1,.6]].forEach(function(p){
  cy(g,p[0],.55,p[1],1.05,1.1,steel,12);
  cy(g,p[0],1.14,p[1],1.12,.09,iron,12);
 });
 bx(g,5.6,.35,-3.6,1.5,.7,1,canvas,.4);
 bx(g,4.6,.3,-3.9,1.1,.6,.85,olive,-.3);
 /* chapter 2: second stall, striped awning, bunting */
 var st2=stageNode(g,"r80yard_ch2");
 stall(st2,4.4,-2.2,wood,darkWood,slate,cream,
  amber,iron,false);
 for(var ai=0;ai<8;ai++){
  var strip=bx(st2,-6.3+ai*1.8,3.62,1.35,
   1.8,.08,2.2,ai%2?cream:olive);
  strip.rotation.x=.22;
 }
 [[-7,1.9],[6.6,1.9]].forEach(function(p){
  bx(st2,p[0],1.75,p[1],.16,3.5,.16,darkWood)});
 segment(st2,[-7,3.35,1.9],[6.6,3.35,1.9],.035,iron);
 for(var bi=0;bi<9;bi++){
  var flaglet=bx(st2,-6+bi*1.55,3.05,1.9,
   .62,.55,.04,bi%3===0?amber:bi%3===1?cream:olive);
  flaglet.rotation.z=(bi%2?.1:-.1);
 }
 bx(st2,0,.12,.4,6.4,.06,2.6,brick);
 [[-1.8,.4],[0,.4],[1.8,.4]].forEach(function(p){
  cy(st2,p[0],.32,p[1],.62,.64,darkWood,10)});
 S.yardStages[2]=st2;
 /* chapter 3: lit sign, lanterns, price board */
 var st3=stageNode(g,"r80yard_ch3");
 bx(st3,-7.5,2.5,4.3,.16,5,.16,darkWood);
 S.signMat=mat("r80y_sign","#f2d49a","#000000");
 bx(st3,-7.5,4.55,4.3,2.7,1.05,.1,S.signMat);
 bx(st3,-7.5,4.55,4.38,1.8,.55,.04,slate);
 bx(st3,-7.5,5.16,4.3,2.9,.12,.2,iron);
 [[7.4,4.4],[-7.4,-4.4]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);
 });
 bx(st3,6.9,1.15,1.8,1.5,2.3,.1,slate,-.5);
 bx(st3,6.9,1.9,1.86,1.05,.34,.04,cream,-.5);
 for(var li=0;li<4;li++)
  bx(st3,6.9,1.45-li*.34,1.86,.8,.1,.04,cream,-.5);
 segment(st3,[-7.5,4.9,4.3],[7.4,3.9,4.4],.03,iron);
 for(var si=0;si<7;si++)
  bx(st3,-5.6+si*2.05,4.62-si*.14,4.36,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* chapter 4: strongbox cage, safe, flag */
 var st4=stageNode(g,"r80yard_ch4");
 bx(st4,6.6,.1,-4.2,3.2,.2,2.4,steel);
 for(var ci=0;ci<7;ci++)
  bx(st4,5.15+ci*.48,1.15,-3.05,.07,2.1,.07,iron);
 for(var cj=0;cj<5;cj++)
  bx(st4,5.05,1.15,-5.1+cj*.48,.07,2.1,.07,iron);
 bx(st4,6.6,2.28,-4.2,3.3,.14,2.5,iron);
 bx(st4,6.6,.75,-4.35,1.5,1.3,1.2,iron);
 bx(st4,6.6,.75,-3.72,.7,.7,.06,steel);
 var dial=cy(st4,6.6,.85,-3.66,.34,.08,amber,14);
 dial.rotation.x=Math.PI/2;
 bx(st4,5.7,.42,-3.7,.72,.64,.6,amber);
 bx(st4,7.5,.42,-3.7,.72,.64,.6,cream);
 bx(st4,-7.4,3.1,-4.4,.14,6.2,.14,darkWood);
 var flag=stageNode(st4,"r80flag");
 flag.position.set(-7.4,5.7,-4.4);
 bx(flag,.85,0,0,1.7,.85,.05,amber);
 bx(flag,.85,0,.04,.8,.4,.03,cream);
 S.flag=flag;
 S.yardStages[4]=st4;
 /* chapter 5: bell frame, beacon, solar roof */
 var st5=stageNode(g,"r80yard_ch5");
 bx(st5,-6.7,2.3,-3.6,1.3,4.6,1.3,brick);
 bx(st5,-6.7,4.75,-3.6,1.6,.3,1.6,iron);
 S.beaconMat=mat("r80y_beacon","#e8a08a","#000000");
 bx(st5,-6.7,5.3,-3.6,.6,.8,.6,S.beaconMat);
 bx(st5,-6.7,5.8,-3.6,.78,.15,.78,iron);
 [[-1.1,0],[1.1,0]].forEach(function(p){
  bx(st5,p[0],1.7,4.6,.16,3.4,.16,darkWood)});
 bx(st5,0,3.5,4.6,2.7,.16,.2,darkWood);
 var bell=stageNode(st5,"r80bell");
 bell.position.set(0,3.42,4.6);
 segment(bell,[0,0,0],[0,-.35,0],.05,iron);
 cy(bell,0,-.72,0,.72,.72,amber,14,.3);
 cy(bell,0,-1.12,0,.86,.12,iron,14);
 S.bell=bell;
 var panel=bx(st5,-3.6,3.85,-2.4,3.6,.08,1.9,slate);
 panel.rotation.x=-.16;
 for(var pi=0;pi<4;pi++){
  var cell=bx(st5,-4.95+pi*.9,3.93,-2.4,
   .78,.04,1.7,steel);
  cell.rotation.x=-.16;
 }
 bx(st5,3.4,.55,4.5,2.6,1.1,1.2,wood);
 bx(st5,3.4,1.32,4.5,2,.44,.95,canvas);
 S.yardStages[5]=st5;
 g.position.set(52,0,18);
 g.rotation.y=.3;
 finish(g);
 S.yard=g;
 refreshYard();
}
function refreshYard(forceCaps,forceChapter){
 if(!S.yard)return {parts:0,crates:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var caps=forceCaps!=null?forceCaps:resNow("caps");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);
 });
 var crates=cratesFor(caps);
 S.crates.forEach(function(t,i){
  t.setEnabled(i<crates)});
 S.yardChapter=chapter;S.cratesOn=crates;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,crates:crates,
  chapter:chapter};
}
function yardTick(now){
 if(S.signMat)
  S.signMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.yardChapter>=3)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 var blink=isDark()&&!extrasOff()&&S.beacon&&
  (Math.floor(now/2000)%2===0);
 if(S.beaconMat)
  S.beaconMat.emissiveColor=blink&&S.yardChapter>=5?
   new BABYLON.Color3(.9,.4,.28):
   new BABYLON.Color3(0,0,0);
 if(S.damLampMat)
  S.damLampMat.emissiveColor=
   isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/2800)%2===0)?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 if(reducedMotion()||extrasOff())return;
 if(S.flag&&S.yardChapter>=4)
  S.flag.rotation.y=Math.sin(now*.0011)*.16;
 if(S.bell&&S.yardChapter>=5)
  S.bell.rotation.z=Math.sin(now*.0009)*.07;
}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var now=Date.now();
 var d=Math.hypot(PL.x-52,PL.z-18);
 if(d<16&&now-S.lastSoundAt>22000){
  S.lastSoundAt=now;
  playSample("clink2",clamp(.3-d*.014,.05,.3));
 }
 var dd=Math.hypot(PL.x-176,PL.z-30);
 if(dd<44&&now-S.lastDamAt>26000){
  S.lastDamAt=now;
  playSample("wind",clamp(.34-dd*.005,.06,.34));
 }
}

/* ===== derelict reservoir dam: eastern horizon ===== */
function buildDam(){
 if(S.dam||!window.scene)return;
 var g=new BABYLON.TransformNode("r80dam",scene);
 var conc=mat("r80d_conc","#8a8d84"),
  darkConc=mat("r80d_dconc","#5c5f58"),
  iron=mat("r80d_iron","#2e3436"),
  rust=mat("r80d_rust","#7c4a3a"),
  olive=mat("r80d_olive","#596348"),
  cream=mat("r80d_cream","#c9c2ae"),
  amber=mat("r80d_amber","#d58b45"),
  sand=mat("r80d_sand","#7d7460"),
  water=mat("r80d_water","#3d5a63"),
  moss=mat("r80d_moss","#596348");
 bx(g,-24,.5,0,52,1,96,sand);
 bx(g,30,.45,0,48,.9,92,water);
 bx(g,30,.95,0,44,.18,86,
  mat("r80d_water2","#46666f"));
 /* arc wall, nine segments bulging downstream */
 for(var i=-4;i<=4;i++){
  var x=6-Math.abs(i)*1.15,z=i*8.6;
  var seg=bx(g,x,8.5,z,5.5,17,9,
   i%2?conc:darkConc,i*.055);
  bx(g,x,17.35,z,6.4,.7,9.2,darkConc,i*.055);
  bx(g,x-3.05,15.6,z,.5,2.6,8.6,moss,i*.055);
  if(i!==0)
   bx(g,x-2.85,6.5,z,.35,7,1.1,darkConc,i*.055);
 }
 /* crest road, parapets, rail posts */
 bx(g,2,17.9,0,7,.35,80,iron);
 for(var ri=0;ri<16;ri++){
  var rz=-37.5+ri*5;
  bx(g,-1.2,18.75,rz,.14,1.4,.14,iron);
  bx(g,5.2,18.75,rz,.14,1.4,.14,iron);
 }
 segment(g,[-1.2,19.45,-38],[-1.2,19.45,38],.07,iron);
 segment(g,[5.2,19.45,-38],[5.2,19.45,38],.07,iron);
 /* spillway chute through the middle */
 var chute=bx(g,-15,6.2,0,24,.7,11,conc);
 chute.rotation.z=.44;
 [-5.8,5.8].forEach(function(z){
  var wall=bx(g,-15,7.4,z,24,2.4,.7,darkConc);
  wall.rotation.z=.44;
 });
 bx(g,4.5,13.8,0,3,6.4,11,iron);
 for(var gi=-1;gi<=1;gi++){
  bx(g,2.8,13.8,gi*3.6,.5,5.6,3,gi?rust:iron);
  segment(g,[2.8,16.6,gi*3.6],[2.8,19.6,gi*3.6],
   .09,iron);
 }
 bx(g,-2,18.6,0,4.5,1.6,12.5,olive);
 bx(g,-2,19.55,0,2.6,.5,.08,amber);
 /* fallen gate and breach blocks downstream */
 var fallen=bx(g,-26,1.6,9,4.6,5.4,.6,rust,.5);
 fallen.rotation.z=.45;
 for(var bi=0;bi<10;bi++)
  bx(g,-30+(bi%5)*5.5,1.1,-26+Math.floor(bi/5)*34+
   (bi%3)*4,3.4,2.2,2.8,bi%2?conc:moss,bi*.7);
 /* crack running down the downstream face */
 for(var ki=0;ki<6;ki++){
  var crack=bx(g,-.2-ki*.32,14.5-ki*2.1,17+ki*1.3,
   .3,2.6,.55,iron);
  crack.rotation.z=.18;
 }
 /* intake tower in the reservoir, bridge to crest */
 cy(g,20,10,-27,5.4,20,conc,14);
 cy(g,20,20.6,-27,6.2,1.2,darkConc,14);
 bx(g,20,22.3,-27,4.2,2.4,4.2,cream);
 var towerRoof=bx(g,20,23.8,-27,5,.4,5,rust);
 towerRoof.rotation.z=.05;
 bx(g,20,22.4,-24.85,2.2,1.1,.08,water);
 segment(g,[18,19.4,-27],[4,18.2,-30],.5,iron);
 segment(g,[18,18.4,-25],[4,17.4,-28],.34,iron);
 for(var ti=0;ti<5;ti++)
  bx(g,15.5-ti*2.8,18.9-ti*.28,-27.6-ti*.55,
   .14,1.5,.14,iron);
 cy(g,20,25.6,-27,.16,3.4,iron,8);
 S.damLampMat=mat("r80d_beacon","#e8a08a","#000000");
 bx(g,20,27.6,-27,.62,.78,.62,S.damLampMat);
 bx(g,20,28.1,-27,.82,.16,.82,iron);
 /* outlet pipes and valve wheels at the toe */
 [-18,18].forEach(function(z){
  var pipe=cy(g,-8,2.6,z,2.2,13,rust,14);
  pipe.rotation.z=Math.PI/2;
  var wheel=tor(g,-13,5.4,z,1.7,.13,amber);
  wheel.rotation.y=Math.PI/2;
  segment(g,[-13,2.8,z],[-13,5.2,z],.14,iron);
 });
 /* scrub and warning signs on the apron */
 for(var si=0;si<8;si++)
  bx(g,-38+(si%4)*7,.9,-34+Math.floor(si/4)*62+
   (si%2)*6,2.8,1.8,2.2,moss,si*.6);
 [[-34,-14],[-34,16]].forEach(function(p){
  bx(g,p[0],1.6,p[1],.14,3.2,.14,iron);
  bx(g,p[0],3,p[1],1.7,1.1,.08,amber);
  bx(g,p[0],3,p[1]+.06,.9,.5,.04,iron);
 });
 g.position.set(176,0,30);
 g.rotation.y=-.35;
 finish(g);
 S.dam=g;
 S.damParts=g.getChildMeshes().length;
}

/* ===== truck solar panel, tailgate table, work lights ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r80kit",scene);
 g.parent=truck;
 var steel=mat("r80t_steel","#454e4a"),
  iron=mat("r80t_iron","#2e3436"),
  olive=mat("r80t_olive","#596348"),
  amber=mat("r80t_amber","#d58b45"),
  cream=mat("r80t_cream","#ddd6c2"),
  slate=mat("r80t_slate","#3d5a63"),
  wood=mat("r80t_wood","#7a5c3a");
 /* chapter 4: cab-roof solar panel */
 var st4=stageNode(g,"r80kit_ch4");
 var frame=bx(st4,0,2.8,-.28,1.72,.07,1.18,iron);
 frame.rotation.x=-.12;
 for(var cx=0;cx<3;cx++)
  for(var cz=0;cz<2;cz++){
   var cell=bx(st4,-.54+cx*.54,
    2.86+(cz?.07:-.07),-.56+cz*.56,
    .48,.035,.5,slate);
   cell.rotation.x=-.12;
  }
 [[-.72,.18],[.72,.18],[-.72,-.74],[.72,-.74]]
  .forEach(function(p){
   segment(st4,[p[0],2.42,p[1]],[p[0],2.76,p[1]-.04],
    .055,iron);
  });
 segment(st4,[.8,2.72,-.8],[.88,1.55,-.95],.035,iron);
 bx(st4,.88,1.38,-.98,.3,.42,.16,olive);
 bx(st4,.88,1.5,-1.08,.16,.1,.04,amber);
 bx(st4,.88,1.3,-1.08,.16,.08,.04,cream);
 S.kitStages[4]=st4;
 /* chapter 7: tailgate table and rear work lights */
 var st7=stageNode(g,"r80kit_ch7");
 bx(st7,0,.94,-2.78,1.74,.08,.82,wood);
 bx(st7,0,.88,-2.78,1.6,.05,.68,iron);
 [[-.78,-3.08],[.78,-3.08]].forEach(function(p){
  segment(st7,[p[0],.9,p[1]],[p[0],.08,p[1]+.12],
   .06,steel);
  bx(st7,p[0],.05,p[1]+.14,.3,.06,.3,iron);
 });
 [[-.82],[.82]].forEach(function(p){
  segment(st7,[p[0],.98,-2.42],[p[0],1.42,-2.3],
   .035,iron);
 });
 bx(st7,-.45,1.06,-2.85,.34,.16,.26,steel);
 bx(st7,.1,1.04,-2.7,.2,.12,.2,amber);
 cy(st7,.52,1.07,-2.92,.15,.18,cream,10);
 bx(st7,.52,1.18,-2.92,.17,.04,.17,iron);
 [-.86,.86].forEach(function(x){
  segment(st7,[x,.55,-2.28],[x,1.95,-2.34],.06,iron);
  bx(st7,x,2.02,-2.36,.34,.26,.14,steel);
  bx(st7,x,2.02,-2.45,.26,.18,.05,cream);
  bx(st7,x,2.2,-2.36,.4,.06,.2,olive);
 });
 segment(st7,[-.86,1.9,-2.34],[.86,1.9,-2.34],
  .035,iron);
 bx(st7,0,.62,-2.42,1.1,.3,.07,olive);
 bx(st7,0,.62,-2.47,.6,.14,.04,amber);
 S.kitStages[7]=st7;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,solar:false,table:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[4])
  S.kitStages[4].setEnabled(chapter>=4);
 if(S.kitStages[7])
  S.kitStages[7].setEnabled(chapter>=7);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  solar:chapter>=4,table:chapter>=7,
  chapter:chapter};
}

/* ===== core-clearance whisper while placing ===== */
function coreClearReadout(x,z,type){
 if(type==="core")return null;
 var dist=Math.hypot((Number(x)||0)-4,
  (Number(z)||0)+3);
 if(dist>3.4)return null;
 var rounded=Math.round(dist*10)/10;
 return {band:dist<2?"blocking":"close",
  dist:rounded,
  text:"core clearance · "+rounded+
   "m from the radio core, "+
   (dist<2?"this would crowd repairs":
    "leave room to reach and repair it")};
}
function clearEl(){
 var el=document.getElementById("r80clear");
 if(!el){
  el=document.createElement("div");
  el.id="r80clear";
  el.setAttribute("aria-hidden","true");
  el.style.cssText="position:fixed;left:50%;"+
   "bottom:calc(708px + max(env(safe-area-inset-bottom,0px),"+
   "var(--bottom-padding,0px)));"+
   "transform:translateX(-50%);z-index:6;"+
   "pointer-events:none;opacity:0;"+
   "transition:opacity .25s;white-space:nowrap;"+
   "background:rgba(20,22,20,.88);"+
   "border:1px solid rgba(213,139,69,.5);"+
   "border-radius:2px;padding:6px 14px;color:#e2dfd3;"+
   "font:600 12.5px 'Barlow Condensed',sans-serif;"+
   "letter-spacing:.13em;text-transform:uppercase";
  document.body.appendChild(el);
 }
 return el;
}
function clearTick(){
 var el=clearEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.clear&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var r=coreClearReadout(ghost.x,ghost.z,ghost.type);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.band==="blocking"?"#bc5146":"#d58b45")+
  "'>Core clearance</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastClearHTML){
  el.innerHTML=html;S.lastClearHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  yardTick(now||performance.now());
  if(S.frame%3===0)clearTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF79&&
      DF79.state().ready))
  return;
 S.ready=true;
 buildYard();buildDam();buildKit();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.yard)buildYard();
   if(!S.dam)buildDam();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();
   soundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF80B={
 refreshYard:refreshYard,cratesFor:cratesFor,
 refreshKit:refreshKit,
 coreClearReadout:coreClearReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","clear","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   yard:!!S.yard,yardParts:S.yardParts,
   yardChapter:S.yardChapter,cratesOn:S.cratesOn,
   dam:!!S.dam,damParts:S.damParts,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
;
/* Round 80 wiring: panel section, R80 save trailer, proof. */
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
 try{return window.DF80A?DF80A.state():{}}catch(e){
  return {}}
}
function bState(){
 try{return window.DF80B?DF80B.state():{}}catch(e){
  return {}}
}

/* ===== save chain audit including R80 ===== */
var EXPECTED=["~R40~","~R42~","~R45~","~R48~",
 "~R50~","~R51~","~R52~","~R53~","~R54~","~R55~",
 "~R56~","~R57~","~R58~","~R59~","~R60~","~R61~",
 "~R62~","~R63~","~R64~","~R65~","~R66~","~R67~",
 "~R68~","~R69~","~R70~","~R71~","~R72~","~R73~",
 "~R74~","~R75~","~R76~","~R77~","~R78~","~R79~",
 "~R80~"];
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
 var tail=code.split("~R80~");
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
 return "<div id='"+idPrefix+"80' style='margin-top:14px;"+
  "border-top:1px solid rgba(184,201,191,.25);"+
  "padding-top:12px'>"+
  "<div style='color:#e87832;font-size:12px;font-weight:700;"+
  "letter-spacing:.24em'>DAWN WHISPER · BARTER EXCHANGE "+
  "· RESERVOIR DAM · ROUND 80</div>"+
  "<p style='color:#a7bcae;font-size:13px;line-height:1.6'>"+
  "Dawn whisper "+(a.dawn?"ON":"OFF")+
  " · "+esc(a.dawnText||"quiet")+"<br>"+
  "Day gap · "+
  esc(a.lastGapText||"not run yet")+
  " ("+(a.gapChecks||0)+" checks)<br>"+
  "Laptop cores · "+
  esc(a.lastCoresText||"not run yet")+
  " ("+(a.coreChecks||0)+" checks)<br>"+
  "Barter exchange chapter "+
  Math.max(1,b.yardChapter||1)+"/7 · "+
  Math.max(0,b.cratesOn||0)+
  "/8 trade crates stacked (caps)<br>"+
  "Derelict reservoir dam eastern horizon · "+
  (b.damParts||0)+" parts, beacon "+
  (a.beacon?"on":"off")+"<br>"+
  "Truck kit · "+(b.kitParts||0)+
  " parts, solar panel at chapter 4, tailgate table "+
  "at 7, now chapter "+Math.max(1,b.kitChapter||1)+"<br>"+
  "Core-clearance whisper "+(a.clear?"ON":"OFF")+
  " while placing near the radio core<br>"+
  "Save chain audit: "+esc(auditText)+"</p>"+
  "<div style='display:flex;gap:8px;flex-wrap:wrap;"+
  "margin-top:10px'>"+
  "<button data-r80='dawn'>Dawn whisper "+
  (a.dawn?"off":"on")+"</button>"+
  "<button data-r80='runGap'>Check day gap</button>"+
  "<button data-r80='runCores'>Check laptop cores</button>"+
  "<button data-r80='sounds'>Exchange clinks "+
  (a.sounds?"off":"on")+"</button>"+
  "<button data-r80='beacon'>Beacons "+
  (a.beacon?"off":"on")+"</button>"+
  "<button data-r80='clear'>Core-clearance whisper "+
  (a.clear?"off":"on")+"</button>"+
  "<button data-r80='kitOn'>Truck kit "+
  (a.kitOn?"off":"on")+"</button>"+
  "<button data-r80='copyreport'>Copy round 80 report</button>"+
  "</div></div>";
}
function bindSection(root){
 root.querySelectorAll("button[data-r80]").forEach(
  function(btn){
   var act=btn.getAttribute("data-r80");
   btn.onclick=function(){
    playSample("ui-click1",.35);
    var a=aState();
    if(act==="runGap"){
     if(window.DF80A)DF80A.runGap();
     return;
    }
    if(act==="runCores"){
     if(window.DF80A)DF80A.runCores();
     return;
    }
    if(act==="copyreport"){
     if(window.DF80A)DF80A.copyReport();
     return;
    }
    var next={};
    next[act]=!a[act];
    if(window.DF80A)DF80A.setPrefs(next);
    if(window.DF80B)DF80B.setPrefs(next);
    refreshSections();
   };
  });
}
function injectInto(container,idPrefix){
 if(!container||container.querySelector("#"+idPrefix+"80"))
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
   var old=c.querySelector("#"+pair[1]+"80");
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

/* ===== R80 save trailer ===== */
function trailerData(){
 var a=aState();
 return {v:1,dawn:!!a.dawn,gap:!!a.gap,
  cores:!!a.cores,sounds:!!a.sounds,
  beacon:!!a.beacon,clear:!!a.clear,
  kitOn:!!a.kitOn,
  dawnShows:a.dawnShows||0,
  gapChecks:a.gapChecks||0,
  coreChecks:a.coreChecks||0};
}
function applyTrailer(data){
 if(!data||data.v!==1)return false;
 if(window.DF80A)DF80A.setPrefs(data);
 if(window.DF80B)DF80B.setPrefs(data);
 return true;
}
function wrapSave(){
 if(S.saveWrapped||!window.DF)return;
 if(!(window.DF79&&DF79.state().saveWrapped))return;
 var origExport=window.exportSave,
     origImport=window.importSave;
 if(typeof origExport!=="function"||
    typeof origImport!=="function")return;
 function wrappedExport(){
  var core=origExport();
  var payload=btoa(unescape(encodeURIComponent(
   JSON.stringify(trailerData()))));
  return core+"~R80~"+payload+"~"+checksum(payload);
 }
 function wrappedImport(code){
  var raw=(code||"").trim();
  var parts=raw.split("~R80~");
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
     "Round 80 trailer was corrupt and was skipped.",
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
 if(!(window.scene&&window.G&&G.ready&&window.DF79&&
      DF79.state().ready&&window.DF80A&&window.DF80B&&
      DF80B.state().ready))
  return;
 S.ready=true;
 if(window.DF80A)DF80A.css();
 watchPanels();
 setInterval(function(){
  try{
   S.tick++;
   if(!S.saveWrapped)wrapSave();
   watchPanels();
   if(window.DF80A)DF80A.tick();
  }catch(e){S.errors++}
 },400);
 if(/proof=playtest80/.test(location.search+location.hash))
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
 step("dawn-whisper",function(){
  var near=DF80A.dawnReadout("night",75);
  var breaking=DF80A.dawnReadout("night",20);
  var deep=DF80A.dawnReadout("night",200);
  var dusk=DF80A.dawnReadout("dusk",20);
  var day=DF80A.dawnReadout("day",20);
  return near.show&&near.secs===75&&
   near.urgency==="near"&&breaking.show&&
   breaking.urgency==="imminent"&&
   !deep.show&&!dusk.show&&!day.show?
   near.text+" | "+breaking.text+
   "; silent before the last ninety seconds":false;
 });
 step("barter-exchange",function(){
  var f1=DF80B.refreshYard(0,1);
  var f3=DF80B.refreshYard(65,3);
  var f5=DF80B.refreshYard(180,5);
  DF80B.refreshYard();
  return f1.crates===0&&f3.crates===5&&
   f5.crates===8&&
   f5.parts>f3.parts&&f3.parts>f1.parts?
   "crates 0, 5, 8 with caps; second stall and "+
   "awning, lit sign, strongbox cage, bell and "+
   "beacon by chapter; parts "+f1.parts+" to "+
   f3.parts+" to "+f5.parts:false;
 });
 step("reservoir-dam",function(){
  var b=DF80B.state();
  return b.dam&&b.damParts>=90?
   b.damParts+" parts eastern horizon, arc wall, "+
   "spillway, sluice gates, intake tower, beacon":false;
 });
 step("day-gap",function(){
  var same=DF80A.gapReadout([
   {name:"autosave",day:4},
   {name:"slot 1",day:4}]);
  var behind=DF80A.gapReadout([
   {name:"autosave",day:3},
   {name:"slot 1",day:6},
   {name:"slot 2",day:5}]);
  var sane=DF80A.gapReadout([
   {name:"autosave",day:6},
   {name:"slot 1",day:5}]);
  var none=DF80A.gapReadout([]);
  return same.ok&&same.spread===0&&
   behind.spread===3&&
   /rolls the run back/.test(behind.verdict)&&
   sane.spread===1&&!none.ok?
   same.text+" | "+behind.text:false;
 });
 step("laptop-cores",function(){
  var strong=DF80A.coresReadout(10,8);
  var mid=DF80A.coresReadout(4,4);
  var weak=DF80A.coresReadout(2,2);
  var none=DF80A.coresReadout(0,null);
  return strong.ok&&strong.cores===10&&
   /headroom/.test(strong.verdict)&&
   /medium to high/.test(mid.verdict)&&
   /medium or low/.test(weak.verdict)&&
   strong.verdict!==weak.verdict&&!none.ok?
   strong.text+" | "+weak.text:false;
 });
 step("truck-kit",function(){
  var t1=DF80B.refreshKit(1);
  var t4=DF80B.refreshKit(4);
  var t7=DF80B.refreshKit(7);
  DF80B.refreshKit();
  var b=DF80B.state();
  return b.kit&&b.kitParts>=24&&
   !t1.solar&&t4.solar&&!t4.table&&
   t7.table&&
   t7.parts>t4.parts&&t4.parts>t1.parts?
   b.kitParts+" parts on the truck; solar panel at "+
   "chapter 4, tailgate table and work lights at 7":
   false;
 });
 step("core-clearance",function(){
  var far=DF80B.coreClearReadout(12,4,"wall");
  var close=DF80B.coreClearReadout(4,0,"wall");
  var block=DF80B.coreClearReadout(4,-1.8,"turret");
  var self=DF80B.coreClearReadout(4,-1.8,"core");
  return far===null&&close.band==="close"&&
   close.dist===3&&block.band==="blocking"&&
   block.dist===1.2&&self===null?
   close.text+" | "+block.text+
   "; silent past 3.4m and for the core itself":false;
 });
 step("export-chain-r80",function(){
  if(!S.saveWrapped)wrapSave();
  var code=DF.exportSave();
  var audit=auditSaveChain(code);
  return audit.ok&&DF.importSave(code)!==false?
   "R40 to R80 chain, "+code.length+
   " chars, audit pass, import ok":false;
 });
 var el=document.createElement("pre");el.id="r80proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;"+
  "overflow:auto;background:#141614;color:#e2dfd3;"+
  "padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 80 PROOF\n"+
  (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+
  "\n\n"+steps.join("\n")+
  "\n\nROUND 80\n"+
  JSON.stringify(DF80.state(),null,1)+
  "\n\nScripted verification in this browser profile. "+
  "Real laptop frame rate, HUD feel, driving and sound "+
  "still need Matt's machine.";
 document.body.appendChild(el);
 S.proof={ok:ok,steps:steps};
}
window.DF80={
 auditSaveChain:auditSaveChain,
 refreshSections:refreshSections,
 state:function(){
  var a=aState(),b=bState();
  return {ready:S.ready,
   dawn:a.dawn,dawnText:a.dawnText,
   dawnShows:a.dawnShows,
   gapChecks:a.gapChecks,
   lastGapText:a.lastGapText,
   coreChecks:a.coreChecks,
   lastCoresText:a.lastCoresText,
   yard:b.yard,yardParts:b.yardParts,
   yardChapter:b.yardChapter,cratesOn:b.cratesOn,
   dam:b.dam,damParts:b.damParts,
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
/* Round 81: overnight loop. Starting experience, clean HUD,
   save/autosave, laptop quality, play-from-spawn feel.
   - Start/HUD: the storm whisper. Only while a weather
     front is actually overhead, one slim plate names the
     storm and whether its checkpoint has been saved.
     Silent in calm and merely wet weather.
   - Save: storm checkpoint. Six seconds after a front
     breaks overhead, the run autosaves once, then waits
     for calm weather before it can arm again. A busy
     sheet, modal or suspended tab postpones, never loses,
     the checkpoint.
   - Laptop: input verdict. Reads pointer, hover and
     touch support and says plainly whether this machine
     is set up for cursor aim or touch controls.
   - Upgrades visible: a keeper's cooperage south-east of
     the base grows canopy, hoop press, lit sign, cask
     rack, gantry and beacon by chapter; finished casks
     multiply with fuel on hand.
   - World: a derelict planetarium on the north-west
     horizon, faceted dome, open slit, telescope, broken
     entrance and a beacon that blinks at dusk.
   - Vehicle: roof cargo pod and side awning roll at
     chapter 3; bonnet spare tyre and recovery tracks
     at chapter 6.
   - Building: a heat whisper while placing, shown only
     when a barrel, generator or kitchen would sit close to
     storage, beds or garden, or the reverse.
   - Laptop: the cooperage and planetarium distance-cull
     when far away, and their animation rests with them.
   - Atmosphere: recorded wood strikes near the cooperage,
     recorded wind at the planetarium. No synth, no spheres.
   Local, unpushed, desktop/laptop first. */
(function(){
"use strict";
var S={ready:false,errors:0,
 storm:true,checkpoint:true,input:true,
 sounds:true,beacon:true,heat:true,kitOn:true,
 stormShows:0,checkpointSaves:0,inputChecks:0,
 lastInput:null,wasStorm:false,armed:true,
 pendingAt:0,savedThisStorm:false,lastStormHTML:""};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r81")||"null");
 if(p){
  ["storm","checkpoint","input","sounds","beacon",
   "heat","kitOn"].forEach(function(k){
    if(p[k]===false)S[k]=false});
  ["stormShows","checkpointSaves","inputChecks"]
   .forEach(function(k){
    if(typeof p[k]==="number")S[k]=p[k]});
 }
}catch(e){}
function storePrefs(){
 try{localStorage.setItem("deadfrequency.r81",
  JSON.stringify({storm:S.storm,
   checkpoint:S.checkpoint,input:S.input,
   sounds:S.sounds,beacon:S.beacon,heat:S.heat,
   kitOn:S.kitOn,stormShows:S.stormShows,
   checkpointSaves:S.checkpointSaves,
   inputChecks:S.inputChecks}))}
 catch(e){}
}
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

/* ===== storm whisper + checkpoint autosave ===== */
function stormReadout(front,phase,saved,pending){
 var f=Number(front);
 if(!isFinite(f)||f<.78)
  return {show:false,storm:false,text:""};
 var severe=f>=.9;
 var tail=saved?"checkpoint saved":
  pending?"checkpoint pending":
  phase==="night"?"hold lit ground":
  "visibility down, thunder rolling in";
 return {show:true,storm:true,severe:severe,
  front:Math.round(f*100)/100,
  text:(severe?"storm overhead":"storm front")+
   " · "+tail};
}
function liveFront(){
 try{
  return window.DF34?Number(DF34.state().front):0;
 }catch(e){return 0}
}
function checkpointDecision(front,armed,playing,
 suspended,busy){
 var f=Number(front)||0;
 if(f<.62)return {save:false,rearm:true,
  reason:"calm enough to rearm"};
 if(f<.78)return {save:false,rearm:false,
  reason:"front has not broken overhead"};
 if(!armed)return {save:false,rearm:false,
  reason:"already checkpointed this storm"};
 if(!playing)return {save:false,rearm:false,
  reason:"not in a run"};
 if(suspended)return {save:false,rearm:false,
  postpone:true,reason:"autosave suspended"};
 if(busy)return {save:false,rearm:false,
  postpone:true,reason:"sheet or modal open"};
 return {save:true,rearm:false,
  reason:"storm checkpoint due"};
}
function css(){
 var st=document.createElement("style");
 st.textContent=
 "#r81storm{position:fixed;left:50%;"+
 "top:min(618px,calc(100vh - 196px));"+
 "transform:translateX(-50%);z-index:6;"+
 "pointer-events:none;opacity:0;"+
 "transition:opacity .35s;white-space:nowrap;"+
 "background:rgba(20,22,20,.86);"+
 "border:1px solid rgba(120,158,174,.55);"+
 "border-radius:2px;padding:7px 16px;color:#e2dfd3;"+
 "font:600 13px 'Barlow Condensed',sans-serif;"+
 "letter-spacing:.13em;text-transform:uppercase}"+
 "#r81storm b{color:#9fc0cc}"+
 "#r81storm.severe{border-color:rgba(213,139,69,.8)}"+
 "#r81storm.severe b{color:#d58b45}"+
 "@media (max-width:760px){#r81storm{"+
 "top:min(604px,calc(100vh - 210px));"+
 "white-space:normal;text-align:center;max-width:92vw}}";
 document.head.appendChild(st);
}
function stormEl(){
 var el=document.getElementById("r81storm");
 if(!el){
  el=document.createElement("div");
  el.id="r81storm";
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  document.body.appendChild(el);
 }
 return el;
}
function stormTick(){
 var front=liveFront();
 var playing=!!(window.G&&G.playing);
 var busy=!!(window.G&&(G.sheetOpen||G.modalOpen));
 var now=Date.now();
 if(front<.62){
  S.armed=true;S.pendingAt=0;
  S.savedThisStorm=false;
 }
 var isStorm=front>=.78;
 if(isStorm&&!S.wasStorm){
  S.stormShows++;
  if(S.checkpoint&&S.armed&&!S.pendingAt)
   S.pendingAt=now+6000;
  storePrefs();
 }
 S.wasStorm=isStorm;
 if(S.pendingAt&&now>=S.pendingAt){
  var suspended=false;
  try{suspended=!!(window.DF42&&
   DF42.state().suspended)}catch(e){}
  var d=checkpointDecision(front,S.armed,playing,
   suspended,busy);
  if(d.save){
   var ok=false;
   try{ok=!!(window.DF42&&
    DF42.autosave("storm")!==false)}catch(e){}
   if(ok){
    S.checkpointSaves++;S.armed=false;
    S.savedThisStorm=true;S.pendingAt=0;
    storePrefs();refreshSections();
   }else S.pendingAt=now+8000;
  }else if(d.postpone||!playing){
   S.pendingAt=now+4000;
  }else S.pendingAt=0;
 }
 var r=stormReadout(front,window.G?G.phase:"",
  S.savedThisStorm,!!S.pendingAt);
 var on=S.storm&&playing&&r.show&&!busy;
 var el=stormEl();
 if(!on){el.style.opacity="0";return}
 el.className=r.severe?"severe":"";
 var parts=r.text.split(" · ");
 var html="<b>"+esc(parts[0])+"</b> &middot; "+
  esc(parts.slice(1).join(" · "));
 if(html!==S.lastStormHTML){
  el.innerHTML=html;S.lastStormHTML=html;
 }
 el.style.opacity=".94";
}

/* ===== laptop input verdict ===== */
function inputReadout(fine,hover,touchPoints){
 var touch=Math.max(0,Math.round(
  Number(touchPoints)||0));
 var verdict,detail;
 if(fine&&hover){
  verdict="cursor aim ready";
  detail=touch>0?
   "mouse or trackpad, touchscreen also present":
   "mouse or trackpad, no touchscreen reported";
 }else if(touch>0){
  verdict="touch controls";
  detail=touch+" touch points, no fine hover pointer";
 }else if(fine||hover){
  verdict="pointer present, hover limited";
  detail="cursor aim should work, check trackpad settings";
 }else{
  verdict="pointer not reported";
  detail="connect a mouse or trackpad for cursor aim";
 }
 return {ok:true,fine:!!fine,hover:!!hover,
  touchPoints:touch,verdict:verdict,
  text:"laptop input · "+verdict+" · "+detail};
}
function runInput(){
 S.inputChecks++;storePrefs();
 var fine=false,hover=false;
 try{
  fine=window.matchMedia("(pointer:fine)").matches;
  hover=window.matchMedia("(hover:hover)").matches;
 }catch(e){}
 var r=inputReadout(fine,hover,
  navigator.maxTouchPoints);
 S.lastInput=r;
 playSample("ui-switch7",.3);
 if(window.toast)
  toast("<b>Laptop input.</b><br>"+
   esc(r.text.split(" · ").slice(1).join(" · "))+
   ".",6800);
 refreshSections();
 return r;
}

function copyReport(){
 var a=window.DF81A?DF81A.state():{};
 var b=window.DF81B?DF81B.state():{};
 var text="Dead Frequency round 81 report\n"+
  "Storm whisper: "+(a.stormText||"quiet")+
  " ("+(a.stormShows||0)+" storms)\n"+
  "Storm checkpoints saved: "+
  (a.checkpointSaves||0)+"\n"+
  "Laptop input: "+
  (a.lastInputText||"not run yet")+
  " ("+(a.inputChecks||0)+" checks)\n"+
  "Cooperage chapter "+
  Math.max(1,b.yardChapter||1)+"/7, "+
  Math.max(0,b.casksOn||0)+
  "/8 finished casks stacked (fuel)\n"+
  "Planetarium parts: "+(b.domeParts||0)+"\n"+
  "Truck kit parts: "+(b.kitParts||0)+
  ", roof pod at chapter 3, bonnet spare at 6\n"+
  "Heat whisper while placing near storage, beds "+
  "or garden\n"+
  "Local, unpushed. No push.";
 function done(ok){
  if(window.toast)
   toast(ok?"<b>Round 81 report copied.</b>":
    "<b>Copy failed.</b> Clipboard was refused.",3800);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text)
   .then(function(){done(true)})
   .catch(function(){done(false)});
 else done(false);
}
function refreshSections(){
 try{if(window.DF81&&DF81.refreshSections)
  DF81.refreshSections()}catch(e){}
}
window.DF81A={stormReadout:stormReadout,
 checkpointDecision:checkpointDecision,
 inputReadout:inputReadout,runInput:runInput,
 copyReport:copyReport,css:css,
 tick:function(){stormTick()},
 setPrefs:function(p){
  if(!p)return;
  ["storm","checkpoint","input","sounds","beacon",
   "heat","kitOn"].forEach(function(k){
   if(typeof p[k]==="boolean")S[k]=p[k]});
  ["stormShows","checkpointSaves","inputChecks"]
   .forEach(function(k){
   if(typeof p[k]==="number"&&isFinite(p[k]))
    S[k]=clamp(Math.round(p[k]),0,1e6)});
  if(!S.checkpoint)S.pendingAt=0;
  else if(S.armed&&!S.pendingAt&&liveFront()>=.78)
   S.pendingAt=Date.now()+6000;
  storePrefs();
 },
 state:function(){
  var r=stormReadout(liveFront(),
   window.G?G.phase:"",S.savedThisStorm,
   !!S.pendingAt);
  return {storm:S.storm,checkpoint:S.checkpoint,
   input:S.input,sounds:S.sounds,
   beacon:S.beacon,heat:S.heat,kitOn:S.kitOn,
   stormText:r.show?r.text:"quiet",
   stormShows:S.stormShows,
   checkpointSaves:S.checkpointSaves,
   checkpointPending:!!S.pendingAt,
   inputChecks:S.inputChecks,
   lastInputText:S.lastInput?S.lastInput.text:null,
   errors:S.errors};
 }};
})();
;
/* Round 81 continued: cooperage, planetarium, truck kit,
   heat whisper, distance culling. Own helpers, publishes
   DF81B; final block wires panel, save trailer, proof. */
(function(){
"use strict";
var S={ready:false,errors:0,sounds:true,beacon:true,
 heat:true,kitOn:true,
 yard:null,yardParts:0,yardStages:{},
 yardChapter:-1,casks:[],casksOn:-1,
 signMat:null,flag:null,beaconMat:null,
 yardCulled:false,
 dome:null,domeParts:0,domeLampMat:null,
 domeCulled:false,
 kit:null,kitParts:0,kitStages:{},kitChapter:-1,
 lastHeatHTML:"",lastSoundAt:0,lastDomeAt:0,frame:0};
try{
 var p=JSON.parse(localStorage.getItem(
  "deadfrequency.r81")||"null");
 if(p)["sounds","beacon","heat","kitOn"].forEach(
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
 var r=window.G&&G.res?G.res:null;
 if(!r){try{r=typeof RS!=="undefined"?RS:null}
  catch(e){}}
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
 var b=BABYLON.MeshBuilder.CreateBox("r81bx",
  {width:w,height:h,depth:d},scene);
 b.position.set(x,y,z);
 if(ry)b.rotation.y=ry;if(rz)b.rotation.z=rz;
 b.material=m;if(parent)b.parent=parent;
 b.isPickable=false;return b;
}
function cy(parent,x,y,z,d,h,m,seg,topD){
 var c=BABYLON.MeshBuilder.CreateCylinder("r81cy",
  {diameter:d,diameterTop:topD==null?d:topD,
   height:h,tessellation:seg||12},scene);
 c.position.set(x,y,z);c.material=m;
 if(parent)c.parent=parent;c.isPickable=false;return c;
}
function tor(parent,x,y,z,d,thick,m){
 var t=BABYLON.MeshBuilder.CreateTorus("r81tor",
  {diameter:d,thickness:thick,tessellation:24},scene);
 t.position.set(x,y,z);t.material=m;
 if(parent)t.parent=parent;t.isPickable=false;return t;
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
function cask(parent,x,z,wood,darkWood,iron,cream,ry){
 var n=stageNode(parent,"r81cask");
 n.position.set(x,0,z);n.rotation.y=ry||0;
 cy(n,0,.58,0,1.02,1.16,wood,14,.88);
 cy(n,0,1.2,0,.9,.09,darkWood,14);
 [.24,.58,.94].forEach(function(y){
  var hoop=tor(n,0,y,0,1.04,.055,iron);
  hoop.rotation.x=Math.PI/2;
 });
 bx(n,0,.62,.53,.42,.3,.04,cream);
 return n;
}

/* ===== cooperage: grows by chapter, casks track fuel ===== */
function casksFor(fuel){
 var n=Number(fuel)||0;
 return n>=110?8:n>=80?7:n>=58?6:n>=40?5:
  n>=26?4:n>=16?3:n>=9?2:n>=4?1:0;
}
function buildYard(){
 if(S.yard||!window.scene)return;
 var g=new BABYLON.TransformNode("r81yard",scene);
 var wood=mat("r81y_wood","#7a5c3a"),
  darkWood=mat("r81y_dwood","#54402a"),
  steel=mat("r81y_steel","#454e4a"),
  iron=mat("r81y_iron","#2e3436"),
  olive=mat("r81y_olive","#596348"),
  cream=mat("r81y_cream","#ddd6c2"),
  amber=mat("r81y_amber","#d58b45"),
  canvas=mat("r81y_canvas","#8a7f63"),
  brick=mat("r81y_brick","#7c4a3a"),
  slate=mat("r81y_slate","#3d5a63");
 bx(g,0,.07,0,16,.14,10.5,
  mat("r81y_gravel","#5c5a52"));
 /* chapter 1: open workshop, stave rack, workbench */
 bx(g,-3.4,1.5,-3.4,7.6,3,.35,brick);
 bx(g,-7.1,1.5,-1.4,.35,3,4.3,brick);
 bx(g,.3,1.5,-1.4,.35,3,4.3,brick);
 var shedRoof=bx(g,-3.4,3.25,-2.1,8.4,.16,4.8,slate);
 shedRoof.rotation.x=.08;
 bx(g,-3.4,2.35,-3.16,3.6,.72,.06,cream);
 bx(g,-3.4,2.35,-3.12,2.1,.36,.04,amber);
 bx(g,-4.8,.62,-1.9,3.4,1.05,1.1,wood);
 bx(g,-4.8,1.2,-1.9,3.7,.12,1.3,darkWood);
 for(var ti=0;ti<5;ti++)
  bx(g,-6.1+ti*.65,1.48,-1.95,.42,.42,.42,
   ti%2?canvas:amber);
 bx(g,-1.3,.95,-2,1.5,1.9,.8,steel);
 var pressWheel=tor(g,-1.3,1.55,-1.52,.86,.09,iron);
 pressWheel.rotation.x=0;
 segment(g,[-1.3,1.55,-1.5],[-1.3,.55,-1.5],.08,iron);
 for(var si=0;si<8;si++){
  var stave=bx(g,2.2+si*.34,1.15,-3.2,
   .24,2.3,.08,si%2?wood:darkWood);
  stave.rotation.z=.1;
 }
 bx(g,3.4,.18,-3.15,3.4,.18,.7,darkWood);
 [[5.9,-2.8],[6.9,-1.7]].forEach(function(p){
  cy(g,p[0],.55,p[1],1.05,1.1,steel,12);
  cy(g,p[0],1.14,p[1],1.12,.09,iron,12);
 });
 bx(g,5.4,.32,.2,1.8,.64,1.1,canvas,.35);
 S.casks=[];
 var spots=[[-6.6,3.1],[-4.8,3.35],[-3,3.1],
  [-1.2,3.35],[.6,3.1],[2.4,3.35],[4.2,3.1],[6,3.35]];
 spots.forEach(function(p,i){
  S.casks.push(cask(g,p[0],p[1],wood,darkWood,
   iron,cream,i*.3));
 });
 /* chapter 2: canopy, hoop press, drying racks */
 var st2=stageNode(g,"r81yard_ch2");
 [[-7,1.7],[.4,1.7],[-7,-.6],[.4,-.6]]
  .forEach(function(p){
   bx(st2,p[0],1.75,p[1],.16,3.5,.16,darkWood)});
 for(var ai=0;ai<6;ai++){
  var strip=bx(st2,-6.4+ai*1.35,3.62,.55,
   1.35,.08,3,ai%2?cream:olive);
  strip.rotation.x=.14;
 }
 bx(st2,3.6,.75,-.6,1.7,1.5,1.3,iron);
 bx(st2,3.6,1.65,-.6,1.9,.22,1.5,steel);
 segment(st2,[3.6,1.75,-.6],[4.7,2.7,-.6],.09,iron);
 bx(st2,4.82,2.82,-.6,.34,.34,.34,amber);
 for(var di=0;di<6;di++)
  bx(st2,5.6,0.65+di*.32,1.3,2.4,.12,.34,
   di%2?wood:darkWood);
 bx(st2,4.55,1.05,1.3,.14,2.1,.14,darkWood);
 bx(st2,6.65,1.05,1.3,.14,2.1,.14,darkWood);
 bx(st2,0,.12,1.1,7.8,.06,2.4,brick);
 S.yardStages[2]=st2;
 /* chapter 3: lit sign, lanterns, order board */
 var st3=stageNode(g,"r81yard_ch3");
 bx(st3,-7.5,2.5,4.3,.16,5,.16,darkWood);
 S.signMat=mat("r81y_sign","#f2d49a","#000000");
 bx(st3,-7.5,4.55,4.3,2.7,1.05,.1,S.signMat);
 bx(st3,-7.5,4.55,4.38,1.8,.55,.04,slate);
 bx(st3,-7.5,5.16,4.3,2.9,.12,.2,iron);
 [[7.4,4.4],[-7.4,-4.4]].forEach(function(p){
  cy(st3,p[0],1.8,p[1],.15,3.6,iron,10);
  bx(st3,p[0],3.75,p[1],.36,.48,.36,S.signMat);
  bx(st3,p[0],4.06,p[1],.5,.12,.5,iron);
 });
 bx(st3,6.9,1.15,-3.7,1.5,2.3,.1,slate,.45);
 bx(st3,6.9,1.9,-3.62,1.05,.34,.04,cream,.45);
 for(var li=0;li<4;li++)
  bx(st3,6.9,1.45-li*.34,-3.62,.8,.1,.04,cream,.45);
 segment(st3,[-7.5,4.9,4.3],[7.4,3.9,4.4],.03,iron);
 for(var gi=0;gi<7;gi++)
  bx(st3,-5.6+gi*2.05,4.62-gi*.14,4.36,
   .18,.24,.18,S.signMat);
 S.yardStages[3]=st3;
 /* chapter 4: cask rack, stacked barrels, flag */
 var st4=stageNode(g,"r81yard_ch4");
 bx(st4,5.8,.22,-4.1,4.2,.24,1.8,darkWood);
 bx(st4,5.8,1.62,-4.1,4.2,.2,1.8,darkWood);
 [[3.85,-4.75],[7.75,-4.75],[3.85,-3.45],
  [7.75,-3.45]].forEach(function(p){
   bx(st4,p[0],1.05,p[1],.16,2.1,.16,iron)});
 [4.55,5.8,7.05].forEach(function(x){
  var low=cask(st4,x,-4.1,wood,darkWood,iron,cream,.2);
  low.position.y=.3;
  var high=cask(st4,x,-4.1,wood,darkWood,iron,amber,-.15);
  high.position.y=1.7;
 });
 bx(st4,-7.4,3.1,-4.4,.14,6.2,.14,darkWood);
 var flag=stageNode(st4,"r81flag");
 flag.position.set(-7.4,5.7,-4.4);
 bx(flag,.85,0,0,1.7,.85,.05,olive);
 bx(flag,.85,0,.04,.8,.4,.03,amber);
 S.flag=flag;
 S.yardStages[4]=st4;
 /* chapter 5: loading gantry, beacon, steam vent */
 var st5=stageNode(g,"r81yard_ch5");
 [[-1.4,4.65],[1.4,4.65]].forEach(function(p){
  bx(st5,p[0],2.2,p[1],.2,4.4,.2,iron);
  segment(st5,[p[0],.2,p[1]],[p[0]*1.7,.2,p[1]-1.1],
   .08,iron);
 });
 bx(st5,0,4.5,4.65,3.6,.24,.3,steel);
 segment(st5,[0,4.42,4.65],[0,3.35,4.65],.05,iron);
 var hook=tor(st5,0,3.12,4.65,.42,.07,amber);
 hook.rotation.y=Math.PI/2;
 bx(st5,-6.7,2.3,-3.6,1.3,4.6,1.3,brick);
 bx(st5,-6.7,4.75,-3.6,1.6,.3,1.6,iron);
 S.beaconMat=mat("r81y_beacon","#e8a08a","#000000");
 bx(st5,-6.7,5.3,-3.6,.6,.8,.6,S.beaconMat);
 bx(st5,-6.7,5.8,-3.6,.78,.15,.78,iron);
 cy(st5,1.2,4.15,-2.6,.42,1.7,steel,12);
 cy(st5,1.2,5.08,-2.6,.58,.18,iron,12);
 bx(st5,3.4,.55,4.5,2.6,1.1,1.2,wood);
 bx(st5,3.4,1.32,4.5,2,.44,.95,canvas);
 S.yardStages[5]=st5;
 g.position.set(38,0,-38);
 g.rotation.y=-.35;
 finish(g);
 S.yard=g;
 refreshYard();
}
function refreshYard(forceFuel,forceChapter){
 if(!S.yard)return {parts:0,casks:0};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 var fuel=forceFuel!=null?forceFuel:resNow("fuel");
 [2,3,4,5].forEach(function(n){
  if(S.yardStages[n])
   S.yardStages[n].setEnabled(chapter>=n);
 });
 var casks=casksFor(fuel);
 S.casks.forEach(function(t,i){
  t.setEnabled(i<casks)});
 S.yardChapter=chapter;S.casksOn=casks;
 S.yardParts=countVisible(S.yard);
 return {parts:S.yardParts,casks:casks,
  chapter:chapter};
}
function yardTick(now){
 if(S.signMat)
  S.signMat.emissiveColor=
   (isDark()&&!extrasOff()&&S.yardChapter>=3)?
   new BABYLON.Color3(.95,.66,.3):
   new BABYLON.Color3(0,0,0);
 var blink=isDark()&&!extrasOff()&&S.beacon&&
  (Math.floor(now/2000)%2===0);
 if(S.beaconMat)
  S.beaconMat.emissiveColor=blink&&S.yardChapter>=5?
   new BABYLON.Color3(.9,.4,.28):
   new BABYLON.Color3(0,0,0);
 if(S.domeLampMat)
  S.domeLampMat.emissiveColor=
   isDark()&&!extrasOff()&&S.beacon&&
   (Math.floor(now/2800)%2===0)?
   new BABYLON.Color3(.9,.35,.25):
   new BABYLON.Color3(0,0,0);
 if(reducedMotion()||extrasOff()||S.yardCulled)return;
 if(S.flag&&S.yardChapter>=4)
  S.flag.rotation.y=Math.sin(now*.0011)*.16;
}
function soundTick(){
 if(!S.sounds||!window.PL||!window.G||!G.playing)
  return;
 var now=Date.now();
 var d=Math.hypot(PL.x-38,PL.z+38);
 if(d<16&&now-S.lastSoundAt>22000){
  S.lastSoundAt=now;
  playSample("hitwood",clamp(.3-d*.014,.05,.3));
 }
 var dd=Math.hypot(PL.x+158,PL.z-112);
 if(dd<48&&now-S.lastDomeAt>26000){
  S.lastDomeAt=now;
  playSample("wind",clamp(.34-dd*.005,.06,.34));
 }
}
function cullTick(){
 if(!window.PL)return;
 if(S.yard){
  var yardOff=Math.hypot(PL.x-38,PL.z+38)>115;
  if(yardOff!==S.yardCulled){
   S.yardCulled=yardOff;
   S.yard.setEnabled(!yardOff);
  }
 }
 if(S.dome){
  var domeOff=Math.hypot(PL.x+158,PL.z-112)>320;
  if(domeOff!==S.domeCulled){
   S.domeCulled=domeOff;
   S.dome.setEnabled(!domeOff);
  }
 }
}

/* ===== derelict planetarium: north-west horizon ===== */
function buildDome(){
 if(S.dome||!window.scene)return;
 var g=new BABYLON.TransformNode("r81dome",scene);
 var conc=mat("r81d_conc","#8a8d84"),
  darkConc=mat("r81d_dconc","#5c5f58"),
  iron=mat("r81d_iron","#2e3436"),
  rust=mat("r81d_rust","#7c4a3a"),
  olive=mat("r81d_olive","#596348"),
  cream=mat("r81d_cream","#c9c2ae"),
  amber=mat("r81d_amber","#d58b45"),
  slate=mat("r81d_slate","#3d5a63"),
  moss=mat("r81d_moss","#596348"),
  sand=mat("r81d_sand","#7d7460");
 bx(g,0,.45,0,58,.9,52,sand);
 cy(g,0,1.05,0,35,1.1,darkConc,24);
 /* circular drum, windows and buttresses */
 cy(g,0,5.6,0,27,9,conc,24);
 cy(g,0,10.35,0,28.4,.8,darkConc,24);
 for(var wi=0;wi<16;wi++){
  var wa=wi/16*Math.PI*2;
  var win=bx(g,Math.sin(wa)*13.55,6.6,
   Math.cos(wa)*13.55,1.7,3.2,.18,
   wi%4===0?amber:slate,wa);
  if(wi%2===0)
   bx(g,Math.sin(wa)*14.1,3.4,Math.cos(wa)*14.1,
    1.1,6.8,1.4,darkConc,wa);
 }
 /* faceted dome in three tapered bands, no sphere */
 cy(g,0,12.2,0,25,3,slate,24,19);
 cy(g,0,15,0,19,2.8,slate,24,12);
 cy(g,0,17.4,0,12,2.4,darkConc,20,4.5);
 cy(g,0,19,0,4.8,.9,iron,16);
 for(var ri=0;ri<12;ri++){
  var ra=ri/12*Math.PI*2;
  segment(g,[Math.sin(ra)*12.4,10.8,Math.cos(ra)*12.4],
   [Math.sin(ra)*2.3,18.7,Math.cos(ra)*2.3],.28,iron);
 }
 /* open observing slit and telescope */
 var slit=bx(g,0,15.4,8.4,3.2,8.6,.5,iron);
 slit.rotation.x=.48;
 var slitLip=bx(g,1.85,15.2,8.55,.35,8.2,.65,rust);
 slitLip.rotation.x=.48;
 var slitLip2=bx(g,-1.85,15.2,8.55,.35,8.2,.65,rust);
 slitLip2.rotation.x=.48;
 bx(g,0,10.9,5.8,2.2,3.2,2.2,iron);
 segment(g,[0,12.2,5.8],[0,17.8,10.8],1.05,cream);
 segment(g,[0,17.8,10.8],[0,18.7,11.7],1.3,iron);
 segment(g,[0,12.2,5.8],[0,10.4,3.7],.55,steelDark());
 function steelDark(){return iron}
 /* entrance portico, steps, fallen sign */
 bx(g,0,4.4,15.2,10,7.2,3.4,cream);
 bx(g,0,8.25,15.2,11,.7,4.2,darkConc);
 [-4.2,-1.4,1.4,4.2].forEach(function(x){
  cy(g,x,3.9,17.2,.72,7.8,conc,12);
  bx(g,x,7.95,17.2,1.05,.35,1.05,darkConc);
 });
 bx(g,0,3.2,17,3.4,6.4,.3,iron);
 bx(g,0,6.9,17.05,5.8,1,.12,amber);
 bx(g,0,6.9,17.14,3.6,.48,.05,slate);
 for(var sti=0;sti<4;sti++)
  bx(g,0,.45+sti*.42,20.6-sti*.75,9-sti*.7,.42,1.5,
   sti%2?conc:darkConc);
 var fallen=bx(g,-8.5,1,20.5,5.2,1.5,.35,rust,.55);
 fallen.rotation.z=.16;
 bx(g,-8.5,1.05,20.72,3.2,.7,.06,cream,.55);
 /* broken dome panels, rubble and scrub */
 for(var pi=0;pi<9;pi++){
  var panel=bx(g,-18+(pi%3)*6,.8,14+
   Math.floor(pi/3)*6,3.6,.35,2.6,
   pi%2?slate:rust,pi*.65);
  panel.rotation.z=(pi%3-1)*.12;
 }
 for(var bi=0;bi<10;bi++)
  bx(g,-21+(bi%5)*9,1,-18+Math.floor(bi/5)*34+
   (bi%3)*3,3.2,2,2.7,bi%2?conc:moss,bi*.7);
 for(var si=0;si<8;si++)
  bx(g,-24+(si%4)*8,.9,-24+Math.floor(si/4)*44+
   (si%2)*5,2.8,1.8,2.2,moss,si*.6);
 /* side annex, vent stack and beacon */
 bx(g,17,3.2,-5,9,6.4,11,brickMat());
 function brickMat(){return rust}
 bx(g,17,6.75,-5,9.8,.7,11.8,darkConc);
 bx(g,17,4.2,.65,4.6,2,.15,slate);
 cy(g,20.5,9,-8.5,1.5,5,iron,12);
 cy(g,20.5,11.7,-8.5,1.9,.45,rust,12);
 cy(g,0,21.2,0,.18,3.6,iron,8);
 S.domeLampMat=mat("r81d_beacon","#e8a08a","#000000");
 bx(g,0,23.25,0,.68,.85,.68,S.domeLampMat);
 bx(g,0,23.82,0,.9,.18,.9,iron);
 [[-15,18],[15,18]].forEach(function(p){
  bx(g,p[0],1.6,p[1],.14,3.2,.14,iron);
  bx(g,p[0],3,p[1],1.7,1.1,.08,amber);
  bx(g,p[0],3,p[1]+.06,.9,.5,.04,iron);
 });
 g.position.set(-158,0,112);
 g.rotation.y=.42;
 finish(g);
 S.dome=g;
 S.domeParts=g.getChildMeshes().length;
}

/* ===== truck roof pod, awning, bonnet spare, tracks ===== */
function buildKit(){
 if(S.kit||!window.scene)return;
 var truck=null;
 try{truck=scene.getTransformNodeByName("r30truck")}
 catch(e){}
 if(!truck)return;
 var g=new BABYLON.TransformNode("r81kit",scene);
 g.parent=truck;
 var steel=mat("r81t_steel","#454e4a"),
  iron=mat("r81t_iron","#2e3436"),
  olive=mat("r81t_olive","#596348"),
  amber=mat("r81t_amber","#d58b45"),
  cream=mat("r81t_cream","#ddd6c2"),
  slate=mat("r81t_slate","#3d5a63"),
  tyre=mat("r81t_tyre","#191d1f");
 /* chapter 3: roof cargo pod and side awning roll */
 var st3=stageNode(g,"r81kit_ch3");
 bx(st3,0,2.16,.42,1.62,.16,1.42,iron);
 bx(st3,0,2.42,.42,1.5,.42,1.3,slate);
 bx(st3,0,2.68,.42,1.34,.14,1.14,olive);
 bx(st3,0,2.48,1.1,.72,.2,.06,amber);
 [-.52,.52].forEach(function(x){
  bx(st3,x,2.44,.42,.1,.52,1.36,iron);
 });
 [[-.68,-.12],[.68,-.12],[-.68,.96],[.68,.96]]
  .forEach(function(p){
   segment(st3,[p[0],2.02,p[1]],[p[0],2.18,p[1]],
    .06,iron);
  });
 var awning=cy(st3,1.08,1.92,-.72,.24,2.15,canvasMat(),12);
 function canvasMat(){return olive}
 awning.rotation.x=Math.PI/2;
 [-1.72,.28].forEach(function(z){
  segment(st3,[.92,1.72,z],[1.08,1.92,z],.055,iron);
  bx(st3,1.08,1.92,z,.3,.3,.08,amber);
 });
 bx(st3,1.12,1.68,-.72,.08,.34,1.7,cream);
 S.kitStages[3]=st3;
 /* chapter 6: bonnet spare tyre and recovery tracks */
 var st6=stageNode(g,"r81kit_ch6");
 var spare=tor(st6,0,1.72,1.62,.92,.24,tyre);
 spare.rotation.x=Math.PI/2;
 cy(st6,0,1.72,1.62,.48,.2,steel,14);
 cy(st6,0,1.86,1.62,.18,.12,amber,10);
 segment(st6,[-.62,1.48,1.25],[.62,1.48,1.99],.07,iron);
 segment(st6,[.62,1.48,1.25],[-.62,1.48,1.99],.07,iron);
 [-1.08,1.08].forEach(function(x){
  bx(st6,x,1.18,-1.35,.1,.72,1.9,amber);
  for(var ti=0;ti<7;ti++)
   bx(st6,x+(x<0?-.07:.07),1.18,-2.12+ti*.26,
    .05,.58,.13,iron);
  segment(st6,[x,1.58,-2.2],[x,1.58,-.5],.045,iron);
 });
 bx(st6,0,.62,2.68,1.25,.3,.12,olive);
 bx(st6,0,.62,2.76,.62,.14,.05,amber);
 S.kitStages[6]=st6;
 finish(g);
 S.kit=g;
 S.kitParts=g.getChildMeshes().length;
 refreshKit();
}
function refreshKit(forceChapter){
 if(!S.kit)return {parts:0,pod:false,spare:false};
 var chapter=forceChapter!=null?forceChapter:
  chapterNow();
 if(S.kitStages[3])
  S.kitStages[3].setEnabled(chapter>=3);
 if(S.kitStages[6])
  S.kitStages[6].setEnabled(chapter>=6);
 S.kit.setEnabled(S.kitOn);
 S.kitChapter=chapter;
 return {parts:countVisible(S.kit),
  pod:chapter>=3,spare:chapter>=6,
  chapter:chapter};
}

/* ===== heat whisper while placing ===== */
var HEAT={barrel:"explosive barrel",generator:"generator",
 kitchen:"kitchen"};
var SENSITIVE={storage:"storage",bed:"bed",
 garden:"garden"};
function heatReadout(x,z,type,structs){
 var ghostHeat=!!HEAT[type];
 var ghostSensitive=!!SENSITIVE[type];
 if(!ghostHeat&&!ghostSensitive)return null;
 var best=null,bestDist=Infinity;
 (Array.isArray(structs)?structs:[]).forEach(
  function(s){
   if(!s||s.dead)return;
   var match=ghostHeat?SENSITIVE[s.type]:HEAT[s.type];
   if(!match)return;
   var d=Math.hypot((Number(s.x)||0)-(Number(x)||0),
    (Number(s.z)||0)-(Number(z)||0));
   if(d<bestDist){bestDist=d;best=s}
  });
 if(!best||bestDist>4.2)return null;
 var dist=Math.round(bestDist*10)/10;
 var nearLabel=ghostHeat?SENSITIVE[best.type]:
  HEAT[best.type];
 var ghostLabel=ghostHeat?HEAT[type]:SENSITIVE[type];
 return {band:bestDist<2.4?"too-close":"warm",
  dist:dist,near:nearLabel,
  text:"heat clearance · "+ghostLabel+" "+dist+
   "m from "+nearLabel+", "+
   (bestDist<2.4?"give it more room":
    "watch sparks and stored fuel")};
}
function heatEl(){
 var el=document.getElementById("r81heat");
 if(!el){
  el=document.createElement("div");
  el.id="r81heat";
  el.setAttribute("aria-hidden","true");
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
  document.body.appendChild(el);
 }
 return el;
}
function heatTick(){
 var el=heatEl();
 var ghost=null;
 try{ghost=typeof ad!=="undefined"?ad:null}
 catch(e){}
 var on=S.heat&&ghost&&ghost.type&&
  window.G&&G.playing&&!G.sheetOpen&&!G.modalOpen;
 if(!on){el.style.opacity="0";return}
 var structs=[];
 try{structs=window.DF?DF.structures:[]}catch(e){}
 var r=heatReadout(ghost.x,ghost.z,ghost.type,structs);
 if(!r){el.style.opacity="0";return}
 var html="<b style='color:"+
  (r.band==="too-close"?"#bc5146":"#d58b45")+
  "'>Heat clearance</b> &middot; "+
  esc(r.text.split(" · ").slice(1).join(" · "));
 if(html!==S.lastHeatHTML){
  el.innerHTML=html;S.lastHeatHTML=html;
 }
 el.style.opacity=".94";
}
function animate(now){
 requestAnimationFrame(animate);
 if(!S.ready||document.hidden)return;
 S.frame++;
 if(extrasOff()&&(S.frame%3))return;
 try{
  yardTick(now||performance.now());
  if(S.frame%3===0)heatTick();
 }catch(e){S.errors++}
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.G&&G.ready&&window.DF80&&
      DF80.state().ready))
  return;
 S.ready=true;
 buildYard();buildDome();buildKit();cullTick();
 requestAnimationFrame(animate);
 setInterval(function(){
  try{
   if(!S.yard)buildYard();
   if(!S.dome)buildDome();
   if(!S.kit)buildKit();
   refreshYard();refreshKit();cullTick();
   soundTick();
  }catch(e){S.errors++}
 },700);
}
window.DF81B={
 refreshYard:refreshYard,casksFor:casksFor,
 refreshKit:refreshKit,heatReadout:heatReadout,
 setPrefs:function(p){
  if(!p)return;
  ["sounds","beacon","heat","kitOn"].forEach(
   function(k){
    if(typeof p[k]==="boolean")S[k]=p[k]});
  refreshKit();
 },
 state:function(){
  return {ready:S.ready,
   yard:!!S.yard,yardParts:S.yardParts,
   yardChapter:S.yardChapter,casksOn:S.casksOn,
   yardCulled:S.yardCulled,
   dome:!!S.dome,domeParts:S.domeParts,
   domeCulled:S.domeCulled,
   kit:!!S.kit,kitParts:S.kitParts,
   kitChapter:S.kitChapter,errors:S.errors};
 }};
var boot=setInterval(function(){init();
 if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},90000);
})();
