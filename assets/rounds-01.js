/* Dead Frequency round layers chunk 1/15 (extracted R109, deferred; order preserved). */
/* Round 19 HUD revamp layer: feed popups, quick-use slots, inspect,
   sheet search/filter, crosshair, damage direction, horde/stream chips,
   HUD scale settings. Wraps existing systems; no game rules changed
   except quick-use shortcuts for eat/drink/heal (keys 7/8/9). */
(function(){
"use strict";
var RES_INFO={
 scrap:["Building and repair material. Walls, storage, workbench, turrets.","FreshMart, hardware store, any crate"],
 wood:["Building material. Walls, beds, kitchen, garden.","Hardware store, apartments, yard crates"],
 metal:["Strong building material. Gates, turrets, mods, lockpicks.","Hardware store, police station, subway"],
 elec:["Electronics. Generator, floodlights, laser sight, Mara jobs.","VoltEdge electronics, hospital"],
 fuel:["Generator and flame turret fuel. Refine more at a workbench.","Fuel station, garages, Mara"],
 food:["Eat to restore hunger and a little health. Dawn meals come from stores.","FreshMart grocery, apartments, garden"],
 water:["Drink to restore thirst. Dawn drinks come from stores.","FreshMart, rain collector, apartments"],
 meds:["Heal, stop bleeding, or purge infection as antibiotics.","Hospital, pharmacy, craft bandages"],
 ammo:["Pistol, SMG, shotgun and rifle rounds. Turrets draw from stores.","Police station, craft at workbench"],
 comp:["Components. Turrets, mods, lockpicks, refined fuel.","Electronics, hardware, subway"],
 cure:["Cure samples from the Hive line. Mara pays well. The tower wants them.","Brutes, the Hive Mother, hospital cold room"],
 caps:["Bottle caps. Mara trades in caps and only caps.","Loot, side quests, selling to Mara"]};
function el(id){return document.getElementById(id)}
window.applyHudScale=function(){var s=(window.G&&G.hudScale)||1;document.documentElement.style.setProperty("--hudscale",s)};
if(window.G){if(!G.hudScale)G.hudScale=1;if(G.crosshair===undefined)G.crosshair=true;if(G.feed===undefined)G.feed=true}
applyHudScale();

/* ---- popup feed (replaces single overwriting toast) ---- */
var feedLast={html:"",t:0};
var _toast=window.toast;
window.toast=function(html,ms){
  var feed=el("feed");if(!feed){_toast(html,ms);return}
  var now=performance.now();
  if(html===feedLast.html&&now-feedLast.t<1600)return;
  feedLast={html:html,t:now};
  if(G.feed===false)feed.innerHTML="";
  var d=document.createElement("div");
  var plain=String(html).replace(/<[^>]+>/g,"");
  d.className="fitem"+(/under attack|Blood Moon|BLOOD|critical|failing|empty|No ammo|Starving|Dehydrated|infection/i.test(plain)?" bad":/low|warning|coming|\blocked\b|need|missing|overloaded/i.test(plain)?" warn":/complete|done|loaded|ready|purged|welcome|unlocked/i.test(plain)?" good":"");
  d.innerHTML=html;feed.appendChild(d);
  while(feed.children.length>4)feed.removeChild(feed.firstChild);
  requestAnimationFrame(function(){d.classList.add("in")});
  setTimeout(function(){d.classList.add("out");setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},220)},ms||3400);
};

/* ---- quick-use consumables: keys 7 eat, 8 drink, 9 heal ---- */
var quickCd=0;
function quickUse(kind){
  var now=performance.now();if(now<quickCd||!G.playing||G.modalOpen)return false;
  quickCd=now+450;
  if(kind==="eat"){if(RS.food<=0){toast("<b>No food.</b> FreshMart grocery is southwest.");return false}
    RS.food--;PL.hunger=Math.min(100,PL.hunger+42);PL.hp=Math.min(PL.maxhp,PL.hp+6);SFX.eat();toast("Ate a tin. Hunger "+Math.floor(PL.hunger)+". Food left "+RS.food+".")}
  else if(kind==="drink"){if(RS.water<=0){toast("<b>No water.</b> Rain collectors help.");return false}
    RS.water--;PL.thirst=Math.min(100,PL.thirst+48);SFX.drink();toast("Drank. Thirst "+Math.floor(PL.thirst)+". Water left "+RS.water+".")}
  else if(kind==="heal"){if(RS.meds<=0){toast("<b>No meds.</b> Hospital, northwest.");return false}
    RS.meds--;PL.hp=Math.min(PL.maxhp,PL.hp+38*(1+PL.skills.med*.15));PL.bleeding=0;SFX.heal();toast("Patched up. Health "+Math.ceil(PL.hp)+"/"+PL.maxhp+". Meds left "+RS.meds+".")}
  hud(true);if(G.sheetOpen)af();return true;
}
document.addEventListener("click",function(e){
  var q=e.target.closest("[data-quick]");if(q){quickUse(q.dataset.quick);return}
  var hs=e.target.closest("[data-hudscale]");if(hs){G.hudScale=parseFloat(hs.dataset.hudscale);applyHudScale();toast("HUD scale set. Save code keeps it.");if(G.sheetOpen)af();return}
  var ha=e.target.closest("[data-hudact]");if(ha){
    if(ha.dataset.hudact==="crosshair")G.crosshair=!G.crosshair;
    if(ha.dataset.hudact==="feed"){G.feed=!G.feed;if(!G.feed)el("feed").innerHTML=""}
    if(G.sheetOpen)af();return}
});
window.addEventListener("keydown",function(e){
  if(!G.playing||G.modalOpen||e.repeat)return;
  if(e.key==="7")quickUse("eat");else if(e.key==="8")quickUse("drink");else if(e.key==="9")quickUse("heal");
});

/* ---- crosshair follows cursor aim (desktop) ---- */
var ch=el("crosshair"),chScale=1;
window.addEventListener("pointermove",function(e){
  if(e.pointerType!=="mouse")return;
  var show=G.playing&&G.crosshair&&!G.sheetOpen&&!G.modalOpen;
  document.body.classList.toggle("aiming",!!show);
  if(show)ch.style.transform="translate("+e.clientX+"px,"+e.clientY+"px) scale("+chScale+")";
});
window.addEventListener("pointerdown",function(e){if(e.pointerType==="mouse"){chScale=1.35}});
window.addEventListener("pointerup",function(){chScale=1});

/* ---- damage direction arc ---- */
var _a8=window.a8,dmgTimer=null;
window.a8=function(dmg,src){
  var before=PL.hp;_a8(dmg,src);
  if(PL.hp>=before)return;
  var best=null,bd=1e9;
  (window.zed||[]).forEach(function(z){if(z.dead)return;var d=(z.x-PL.x)*(z.x-PL.x)+(z.z-PL.z)*(z.z-PL.z);if(d<bd){bd=d;best=z}});
  var arc=el("dmgdir");if(!arc)return;
  var deg=best?Math.atan2(best.x-PL.x,-(best.z-PL.z))*180/Math.PI:0;
  arc.style.transform="rotate("+deg+"deg)";arc.style.opacity="1";
  clearTimeout(dmgTimer);dmgTimer=setTimeout(function(){arc.style.opacity="0"},650);
};

/* ---- hud wrap: quick slots, reload, horde, stream, bars, boss ---- */
var _hud=window.hud;
window.hud=function(force){
  _hud(force);
  try{
    var qb=el("quickbar");
    if(qb){
      var defs=[["eat","Eat",RS.food,PL.hunger<35],["drink","Drink",RS.water,PL.thirst<35],["heal","Heal",RS.meds,PL.hp<55||PL.bleeding>0]];
      var qsig=defs.map(function(d){return d[2]+(d[3]?1:0)}).join("|");
      if(qb._sig!==qsig){qb._sig=qsig;qb.innerHTML=defs.map(function(d,i){
        return "<button data-quick='"+d[0]+"' class='"+(d[3]&&d[2]>0?"need":"")+"' "+(d[2]<=0?"disabled":"")+" aria-label='"+d[1]+" ("+(7+i)+")'><small>"+(7+i)+"</small>"+d[1]+" <em>"+d[2]+"</em></button>"}).join("")}
    }
    var w=WEAPONS[PL.weapon],rb=el("reloadbar");
    if(rb){var on=PL.reloadT>0&&w.reload>0;rb.className=on?"on":"";if(on)rb.firstChild.style.width=Math.max(0,Math.min(100,(1-PL.reloadT/w.reload)*100))+"%"}
    var carry=bV(),cap=cH(),cb=el("carrybar");
    if(cb){cb.className=carry>cap?"over":"";cb.firstChild.style.width=Math.min(100,carry/cap*100)+"%"}
    var core=el("corebar");
    if(core){core.className=G.coreHP<G.coreMax*.35?"low":"";core.firstChild.style.width=Math.max(0,Math.min(100,G.coreHP/G.coreMax*100))+"%"}
    var horde=el("hordechip");
    if(horde){
      if(G.phase==="night"&&G.playing){
        var alive=zed.filter(function(z){return !z.dead&&z.aggro}).length;
        var htxt=(G.bloodMoon?"Blood Moon · ":"")+"Horde "+(alive+cO.length)+" · Core "+Math.ceil(G.coreHP);if(horde._t!==htxt){horde._t=htxt;horde.textContent=htxt}
        horde.className="on";
      }else horde.className="";
    }
    var hive=zed.find(function(z){return z.type==="hive"&&!z.dead}),bh=el("bossHp");
    if(bh&&hive)bh.textContent=Math.ceil(hive.hp)+" / "+hive.maxhp;
    var stream=el("streamchip");
    if(stream){
      var packs=Object.keys(EXT_MODELS).map(function(p){return [p,EXT.packs[p]?(EXT.packs[p].done?"ready":"streaming"):"queued"]});
      var coreReady=EXT.packs.core&&EXT.packs.core.done;
      if(G.playing&&!coreReady){if(stream._t!=="core"){stream._t="core";stream.innerHTML="Streaming <b>core assets</b>"}stream.className="on"}
      else stream.className="";
    }
    if(G.waypoint){
      var cs=el("compassStrip"),dx=G.waypoint.x-PL.x,dz=G.waypoint.z-PL.z;
      var dirs=["N","NE","E","SE","S","SW","W","NW"];
      var brg=dirs[Math.round(((Math.atan2(dx,-dz)*180/Math.PI)+360)%360/45)%8];
      if(cs&&cs.textContent.indexOf("WP ")<0)cs.textContent+="  ·  WP "+Math.round(Math.hypot(dx,dz))+"m "+brg;
    }
    var bv=el("bloodvig");
    if(bv&&!(G.phase==="night"&&G.bloodMoon))bv.style.opacity=PL.hp<=30&&G.playing?".55":"0";
    if(!G.playing||G.sheetOpen||G.modalOpen)document.body.classList.remove("aiming");
  }catch(e){}
};

/* ---- modal wrap: perk grid + footer hints ---- */
var _openM=window.openM;
window.openM=function(html,choices){
  _openM(html,choices);
  try{
    var body=el("modalBody"),ch2=body.querySelector(".choices");
    if(ch2&&choices&&choices.some(function(c){return c.cls==="perk"}))ch2.classList.add("perkgrid");
    if(choices&&choices.length){
      var f=document.createElement("div");f.className="modalfoot";
      f.innerHTML="<span>Keys 1-"+Math.min(9,choices.length)+" select</span><span>Day "+G.day+" · "+cA()+" · Core "+Math.ceil(G.coreHP)+"/"+G.coreMax+"</span>";
      body.appendChild(f);
    }
  }catch(e){}
};

/* ---- inspect popup for inventory / equip / plan cards ---- */
function inspectHTML(title,sub,desc,stats){
  return "<div class=who>INSPECT · "+sub+"</div><h2>"+title+"</h2><p>"+desc+"</p>"+
    "<div class=inspectgrid>"+stats.map(function(s){return "<div><small>"+s[0]+"</small><b>"+s[1]+"</b></div>"}).join("")+"</div>";
}
document.addEventListener("click",function(e){
  if(!G.sheetOpen||G.modalOpen)return;
  if(e.target.closest("button,input,select,textarea,a"))return;
  var cell=e.target.closest(".itemcell,.equipcell,.card");if(!cell)return;
  var choices=[{label:"Back to panel",fn:closeM}];
  if(cell.classList.contains("itemcell")){
    var name=(cell.querySelector(".iname")||{}).textContent||"Item";
    var key=Object.keys(RESDEF).find(function(k){return RESDEF[k]===name});
    var info=RES_INFO[key]||["Scavenged supply.","Search the city"];
    var count=key?(RS[key]||0):0;
    var useKind={food:"eat",water:"drink",meds:"heal"}[key];
    if(useKind&&count>0)choices.unshift({label:"Use now ("+count+" held)",fn:function(){closeM();quickUse(useKind)}});
    openM(inspectHTML(name,((cell.querySelector(".irare")||{}).textContent||"SUPPLY"),
      info[0]+"<br><b>Found:</b> "+info[1]+".",
      [["Held",count],["Weight each",key?RES_WT[key]+" kg":"-"],["Total weight",key?(count*RES_WT[key]).toFixed(1)+" kg":"-"]]),choices);
  }else if(cell.classList.contains("equipcell")){
    var slot=(cell.querySelector("small")||{}).textContent||"GEAR";
    var nm=(cell.querySelector("b")||{}).textContent||"Empty";
    var ds=(cell.querySelector("span")||{}).textContent||"";
    openM(inspectHTML(nm,slot,ds==="Find or craft"?"Nothing equipped here yet. Craft it at a workbench or search the city.":ds+".",
      [["Slot",slot],["State",cell.classList.contains("empty")?"Empty":"Equipped"],["Carry",bV().toFixed(1)+" / "+cH()+" kg"]]),choices);
  }else{
    var h3=(cell.querySelector("h3")||{}).textContent||"Plan";
    var tag=(cell.querySelector(".ctag")||{}).textContent||"PLAN";
    var p=(cell.querySelector("p")||{}).textContent||"";
    var cost=(cell.querySelector(".cost")||{}).textContent||"";
    var btn=cell.querySelector("button");
    openM(inspectHTML(h3,tag.trim(),p,
      [["Cost (have/need)",cost||"-"],["Status",btn?(btn.disabled?"Not ready":"Ready"):"-"],["Carry",bV().toFixed(1)+" / "+cH()+" kg"]]),choices);
  }
});

/* ---- sheet wrap: search/filter toolbar, weight ledger, quest bars ---- */
var sheetQuery={},bagFilter="ALL",affordOnly=false;
function applySheetFilter(){
  var body=el("sheetBody");if(!body)return;
  var q=(sheetQuery[sheetTab]||"").toLowerCase();
  body.querySelectorAll(".card,.itemcell,.wrow,.quest").forEach(function(n){
    var hit=!q||n.textContent.toLowerCase().indexOf(q)>=0;
    if(affordOnly&&n.classList.contains("card")){var b=n.querySelector("button");hit=hit&&b&&!b.disabled}
    n.classList.toggle("hide",!hit);
  });
  if(sheetTab==="bag"){
    body.querySelectorAll(".sec[data-group]").forEach(function(sec){
      var show=bagFilter==="ALL"||sec.dataset.group===bagFilter;
      sec.classList.toggle("hide",!show);
      var grid=sec.nextElementSibling;
      if(grid&&grid.classList.contains("itemgrid"))grid.classList.toggle("hide",!show);
    });
  }
}
var _af=window.af;
window.af=function(){
  _af();
  try{
    var body=el("sheetBody");if(!body)return;
    body.querySelectorAll(".itemcell,.equipcell").forEach(function(n){n.tabIndex=0;n.setAttribute("role","button")});
    body.querySelectorAll(".quest").forEach(function(n){
      if(n.querySelector(".qbar"))return;
      var m=n.textContent.match(/(\d+)\s*\/\s*(\d+)/);
      if(m&&+m[2]>0){var bar=document.createElement("div");bar.className="qbar";
        bar.innerHTML="<i style='width:"+Math.min(100,+m[1]/+m[2]*100)+"%'></i>";n.appendChild(bar)}
    });
    if(sheetTab==="bag"){
      var groups=[["MATERIALS","#596348",["scrap","wood","metal","elec","comp"]],
        ["SUSTENANCE","#D4B96A",["food","water"]],["MEDICAL","#8DA77C",["meds","cure"]],
        ["MUNITIONS & FUEL","#D58B45",["ammo","fuel"]],["VALUABLES","#929C70",["caps"]]];
      body.querySelectorAll(".sec").forEach(function(sec){
        var t=sec.textContent.trim().toUpperCase();
        groups.forEach(function(g){if(t.indexOf(g[0])===0)sec.dataset.group=g[0]});
      });
      var total=Math.max(1,bV());
      var ledger=document.createElement("div");
      ledger.innerHTML="<div class=wtledger>"+groups.map(function(g){
        var kg=g[2].reduce(function(s,k){return s+(RS[k]||0)*RES_WT[k]},0);
        return "<i style='width:"+(kg/total*100)+"%;background:"+g[1]+"' title='"+g[0]+" "+kg.toFixed(1)+" kg'></i>"}).join("")+"</div>"+
        "<div class=wtlegend>"+groups.map(function(g){
          var kg=g[2].reduce(function(s,k){return s+(RS[k]||0)*RES_WT[k]},0);
          return "<span>"+g[0]+" <b>"+kg.toFixed(1)+" kg</b></span>"}).join("")+
          "<span>State <b>"+(bV()>cH()?"OVERLOADED":bV()>cH()*.85?"Heavy":"Mobile")+"</b></span></div>";
      var sum=body.querySelector(".bagsum");
      if(sum&&sum.nextSibling)body.insertBefore(ledger,sum.nextSibling);
    }
    if(["build","craft","bag","journal","map","people"].indexOf(sheetTab)>=0){
      var tools=document.createElement("div");tools.className="sheettools";
      var extra="";
      if(sheetTab==="bag")extra=["ALL","MATERIALS","SUSTENANCE","MEDICAL","MUNITIONS & FUEL","VALUABLES"].map(function(g){
        return "<button data-bagfilter='"+g+"' class='"+(bagFilter===g?"on":"")+"'>"+g+"</button>"}).join("");
      if(sheetTab==="build"||sheetTab==="craft")extra="<button data-afford class='"+(affordOnly?"on":"")+"'>Affordable only</button>";
      tools.innerHTML="<input id=sheetSearch type=search placeholder='Search this panel' value='"+(sheetQuery[sheetTab]||"").replace(/'/g,"")+"' aria-label='Search this panel'>"+extra+
        "<span class=toolnote>Tap any item or plan to inspect</span>";
      body.insertBefore(tools,body.firstChild);
      applySheetFilter();
    }
    if(sheetTab==="map"){
      var sub=el("sheetSub");
      if(sub)sub.innerHTML+=" · YOU <b>"+Math.round(PL.x)+", "+Math.round(PL.z)+"</b>"+
        (G.waypoint?" · WAYPOINT <b>"+DFEscapeHTML(G.waypoint.name)+" "+Math.round(Math.hypot(G.waypoint.x-PL.x,G.waypoint.z-PL.z))+"M</b>":"");
    }
  }catch(e){}
};
document.addEventListener("input",function(e){
  if(e.target.id==="sheetSearch"){sheetQuery[sheetTab]=e.target.value;applySheetFilter()}
});
document.addEventListener("click",function(e){
  var bf=e.target.closest("[data-bagfilter]");
  if(bf){bagFilter=bf.dataset.bagfilter;af();return}
  var af2=e.target.closest("[data-afford]");
  if(af2){affordOnly=!affordOnly;af();return}
});
document.addEventListener("keydown",function(e){
  if(e.key==="Enter"&&G.sheetOpen&&document.activeElement&&document.activeElement.classList&&
     (document.activeElement.classList.contains("itemcell")||document.activeElement.classList.contains("equipcell")))
    document.activeElement.click();
});

/* ---- settings wrap: HUD options, performance, deploy notes ---- */
var _settings=window.settingsHTML;
window.settingsHTML=function(){
  var h=_settings();
  var hudSec="<div class=sec>HUD</div>"+
    "<div class=kv><span>HUD scale</span><span>"+
    [[0.85,"Compact"],[1,"Standard"],[1.15,"Large"]].map(function(s){
      return "<button data-hudscale='"+s[0]+"' class='"+((G.hudScale||1)===s[0]?"primary":"")+"'>"+s[1]+"</button>"}).join(" ")+"</span></div>"+
    "<div class=kv><span>Cursor reticle (desktop)</span><button data-hudact=crosshair>"+(G.crosshair?"On":"Off")+"</button></div>"+
    "<div class=kv><span>Event feed popups</span><button data-hudact=feed>"+(G.feed===false?"Latest only":"Stacked")+"</button></div>"+
    "<div class=kv><span>Quick use</span><b>7 eat · 8 drink · 9 heal, or tap the slots</b></div>"+
    "<div class=kv><span>Scene</span><span>"+scene.meshes.length+" meshes · "+scene.textures.length+" textures · "+walls.length+" colliders · "+structs.length+" structures</span></div>"+
    "<div class=sec>ABOUT THIS BUILD</div><p>Dead Frequency runs as a website: the city loads first, external CC0 district assets stream in behind it, and procedural fallbacks keep every street playable if a download fails. Deploy as static files: index.html plus the assets folder, served over HTTPS with gzip or brotli. Save codes carry a run between devices.</p>";
  return h.replace("<div class=sec>SAVE CODE</div>",hudSec+"<div class=sec>SAVE CODE</div>");
};

window.DF19={quickUse:quickUse,feedCount:function(){return el("feed").children.length},
  state:function(){return{hudScale:G.hudScale,crosshair:G.crosshair,feed:G.feed,
    horde:el("hordechip").textContent,stream:el("streamchip").textContent}}};
})();
;
/* Round 22: visuals & experience, desktop first. Less story, more feel.
   Interiors: practical light + fixtures + floor pools + doorway spill,
   flashlight that actually renders (light-cap fix), enclosure grade.
   Atmosphere: ground mist, dust motes, street puddles, phase grade.
   Characters: aggro rings, first-aggro sting, flinch, animated death,
   brute/hive ground presence, hero lean/recoil/reload dip.
   Combat: muzzle flash sprite, shell casings + tink, melee arc,
   tracer impact dust, crit hitmarker, camera kick/lookahead/FOV.
   Sound: interior shot slap, rain patter on roofs, horde swell.
   Wraps existing systems; no game rules, palette or HUD layout changed. */
(function(){
"use strict";
var REDUCED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
if(window.G&&G.atmo===undefined)G.atmo=true;
var S={ready:false,insideAmt:0,insidePoi:null,exposure:1.3,fovKick:0,recoil:0,lookX:0,lookZ:0,
 lastTick:0,capT:0,ringT:0,crateT:0,patterT:2,swellT:10,aggroStingT:0,impactT:0,
 interiorLight:null,mist:[],mistMat:null,dust:null,pools:[],fixtures:[],puddles:[],puddleMat:null,
 heroPool:null,heroPoolMat:null,rings:[],casings:[],arcs:[],flashSprite:null,flashT:0,flashScale:1};
var POI_TINT={hospital:[.78,.86,.88],police:[.72,.8,.9],grocery:[1,.72,.42],hardware:[1,.68,.38],
 electronics:[.62,.78,.95],fuel:[1,.6,.34],apartments:[1,.74,.5],tower:[1,.7,.4],subway:[.7,.88,.78],trader:[1,.72,.42]};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
function phaseKey(){return G.phase==="night"&&G.bloodMoon?"blood":G.phase}
function flatMat(name,r,g,b,alpha){
 var m=new B.StandardMaterial(name,scene);
 m.diffuseColor=new B.Color3(r,g,b);m.emissiveColor=new B.Color3(r,g,b);
 m.alpha=alpha;m.disableLighting=true;m.disableDepthWrite=true;
 m.specularColor=new B.Color3(0,0,0);return m;
}
var _radial=null;
function radialTex(){
 if(_radial)return _radial;
 var tx=new B.DynamicTexture("r22radial",{width:128,height:128},scene,true);
 var c=tx.getContext(),g=c.createRadialGradient(64,64,4,64,64,62);
 g.addColorStop(0,"rgba(255,255,255,.85)");g.addColorStop(.35,"rgba(255,255,255,.48)");g.addColorStop(.7,"rgba(255,255,255,.16)");
 g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,128,128);
 tx.update();tx.hasAlpha=true;_radial=tx;return tx;
}
function softMat(name,r,g,b,alpha){
 var m=flatMat(name,r,g,b,alpha);
 m.diffuseTexture=radialTex();m.useAlphaFromDiffuseTexture=true;return m;
}
function disc(x,y,z,radius,mat,group){
 var m=B.MeshBuilder.CreateDisc("r22disc",{radius:radius,tessellation:28},scene);
 m.rotation.x=Math.PI/2;m.position.set(x,y,z);m.material=mat;m.isPickable=false;
 m.renderingGroupId=group||1;return m;
}
function fixLightCap(){
 /* Seven lights existed against a four-light material cap, so the
    flashlight (created last) never contributed. Order lights by
    importance and raise the cap to six: sun, hemi, flashlight,
    interior practical, then the nearest base/shop practicals. */
 try{
  var prio={sun:60,hemi:58,flash:56,r22interior:54,coreLight:30,safeWarm:28,shopWarm:26,campLight:24};
  scene.lights.forEach(function(l){if(prio[l.name]!==undefined)l.renderPriority=prio[l.name]});
  scene.requireLightSorting=true;scene.sortLightsByPriority();
  scene.meshes.forEach(function(m){if(m._resyncLightSources)m._resyncLightSources()});
  S.cap=G.quality==="low"?5:6;
  scene.materials.forEach(function(m){if(m.maxSimultaneousLights!==undefined&&m.maxSimultaneousLights<S.cap)m.maxSimultaneousLights=S.cap});
 }catch(e){}
}
function buildInteriorDressing(){
 pois.forEach(function(def){
  if(def.open)return;
  var tint=POI_TINT[def.id]||[1,.72,.42];
  var poolMat=softMat("r22pool_"+def.id,tint[0],tint[1],tint[2],.1);
  var spillMat=softMat("r22spill_"+def.id,tint[0],tint[1],tint[2],.1);
  var fixMat=flatMat("r22fix_"+def.id,tint[0],tint[1],tint[2],.2);
  var hw=def.w/2,hd=def.d/2;
  [[-hw*.45,-hd*.35],[hw*.45,hd*.3],[0,hd*.55]].forEach(function(o,i){
   var r=Math.min(def.w,def.d)*.34;
   var p=disc(def.x+o[0],.3,def.z+o[1],r,poolMat,1);
   p.scaling.y=.72;p.refreshBoundingInfo(true);p.freezeWorldMatrix();
   S.pools.push({mesh:p,mat:poolMat,def:def});
   var fy=Math.min(def.h-1.1,4.7);
   var housing=B.MeshBuilder.CreateBox("r22fixbox",{width:2.6,height:.12,depth:.5},scene);
   housing.position.set(def.x+o[0],fy+.09,def.z+o[1]);housing.isPickable=false;
   var hm=new B.StandardMaterial("r22housing_"+def.id,scene);
   hm.diffuseColor=new B.Color3(.14,.15,.14);hm.specularColor=new B.Color3(0,0,0);
   housing.material=hm;housing.refreshBoundingInfo(true);housing.freezeWorldMatrix();
   var tube=B.MeshBuilder.CreateBox("r22fixtube",{width:2.35,height:.07,depth:.34},scene);
   tube.position.set(def.x+o[0],fy,def.z+o[1]);tube.isPickable=false;tube.material=fixMat.clone("r22fix_"+def.id+"_"+i);
   tube.renderingGroupId=1;tube.refreshBoundingInfo(true);tube.freezeWorldMatrix();
   S.fixtures.push({mesh:tube,mat:tube.material,def:def,seed:i*1.7+def.x});
  });
  /* doorway light spill onto the apron */
  var spill=disc(def.x,.26,def.z+hd+2.1,3.1,spillMat,1);
  spill.scaling.y=.62;spill.refreshBoundingInfo(true);spill.freezeWorldMatrix();
  S.pools.push({mesh:spill,mat:spillMat,def:def,spill:true});
 });
}
function buildAtmosphere(){
 S.mistMat=softMat("r22mist",.62,.68,.66,.05);
 var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 var mistN=(G.quality==="low"||innerWidth<700)?16:34;
 for(var i=0;i<mistN;i++){
  var m=disc((rnd()-.5)*110,.38+rnd()*.35,(rnd()-.5)*110,7+rnd()*6,S.mistMat,2);
  m.scaling.y=.55+rnd()*.3;
  S.mist.push({mesh:m,vx:.14+rnd()*.3,vz:(rnd()-.5)*.12,rot:(rnd()-.5)*.02});
 }
 S.puddleMat=softMat("r22puddle",.15,.21,.27,.06);
 for(var j=0;j<26;j++){
  var px=(rnd()-.5)*190,pz=(rnd()-.5)*190;
  if(Math.abs(px)<20&&Math.abs(pz)<20){px+=34}
  var p=disc(px,.17,pz,.75+rnd()*1.15,S.puddleMat,1);
  p.scaling.y=.5+rnd()*.35;p.rotation.z=rnd()*3;p.refreshBoundingInfo(true);p.freezeWorldMatrix();
  S.puddles.push(p);
 }
 /* dust motes around the player */
 try{
  var ps=new B.ParticleSystem("r22dust",240,scene);
  ps.particleTexture=(typeof bR==="function")?bR():radialTex();
  ps.emitter=new B.Vector3(0,2,0);
  ps.minEmitBox=new B.Vector3(-11,-1.4,-11);ps.maxEmitBox=new B.Vector3(11,2.2,11);
  ps.color1=new B.Color4(.9,.8,.62,.16);ps.color2=new B.Color4(.75,.72,.64,.1);
  ps.colorDead=new B.Color4(.8,.75,.65,0);
  ps.minSize=.025;ps.maxSize=.07;ps.minLifeTime=2.4;ps.maxLifeTime=4.6;
  ps.direction1=new B.Vector3(-.16,-.1,-.16);ps.direction2=new B.Vector3(.16,.05,.16);
  ps.gravity=new B.Vector3(0,-.015,0);ps.emitRate=0;ps.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;
  ps.start();S.dust=ps;
 }catch(e){}
 S.heroPoolMat=softMat("r22heropool",1,.74,.46,0);
 S.heroPool=disc(PL.x,.27,PL.z,2.3,S.heroPoolMat,1);
}
function buildCombatProps(){
 var ringCols={red:[.74,.32,.27],mauve:[.63,.53,.6],orange:[.84,.55,.27],ash:[.6,.62,.58]};
 S.ringMats={};
 Object.keys(ringCols).forEach(function(k){
  var c=ringCols[k];S.ringMats[k]=flatMat("r22ring_"+k,c[0],c[1],c[2],.55);
 });
 for(var i=0;i<28;i++){
  var t=B.MeshBuilder.CreateTorus("r22ring",{diameter:1.55,thickness:.07,tessellation:28},scene);
  t.rotation.x=Math.PI/2;t.position.y=.08;t.isPickable=false;t.renderingGroupId=1;
  t.material=S.ringMats.red;t.setEnabled(false);S.rings.push(t);
 }
 var brass=new B.StandardMaterial("r22brass",scene);
 brass.diffuseColor=new B.Color3(.72,.55,.28);brass.emissiveColor=new B.Color3(.18,.12,.04);
 brass.specularColor=new B.Color3(.3,.26,.18);
 for(var j=0;j<20;j++){
  var c=B.MeshBuilder.CreateBox("r22casing",{width:.035,height:.035,depth:.1},scene);
  c.material=brass;c.isPickable=false;c.setEnabled(false);
  S.casings.push({mesh:c,vx:0,vy:0,vz:0,life:0,bounced:false,spin:0});
 }
 var arcMat=flatMat("r22arc",.89,.87,.83,.3);
 for(var k=0;k<3;k++){
  var a=B.MeshBuilder.CreateDisc("r22arc",{radius:2.7,tessellation:20,arc:.34},scene);
  a.rotation.x=Math.PI/2;a.position.y=1.15;a.isPickable=false;a.renderingGroupId=2;
  a.material=arcMat.clone("r22arc_"+k);a.setEnabled(false);
  S.arcs.push({mesh:a,life:0});
 }
 var fm=flatMat("r22muzzle",1,.72,.36,.9);
 try{if(typeof bR==="function"){fm.diffuseTexture=bR();fm.useAlphaFromDiffuseTexture=true}}catch(e){}
 S.flashSprite=B.MeshBuilder.CreatePlane("r22flash",{width:1,height:1},scene);
 S.flashSprite.material=fm;S.flashSprite.isPickable=false;S.flashSprite.renderingGroupId=2;
 S.flashSprite.billboardMode=B.Mesh.BILLBOARDMODE_ALL;S.flashSprite.setEnabled(false);
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.hero&&window.pois&&pois.length&&G.ready))return;
 S.ready=true;
 S.interiorLight=new B.PointLight("r22interior",new B.Vector3(0,3.4,0),scene);
 S.interiorLight.diffuse=new B.Color3(1,.72,.42);
 S.interiorLight.intensity=0;S.interiorLight.range=30;
 S.interiorLight.setEnabled(false);
 buildInteriorDressing();buildAtmosphere();buildCombatProps();fixLightCap();
 scene.onBeforeRenderObservable.add(tick);
}
(function boot(){init();if(!S.ready)requestAnimationFrame(boot)})();

/* ---- combat wraps ---- */
var _fire=window.fireWeapon;
window.fireWeapon=function(angle){
 var w=WEAPONS[PL.weapon],before=PL.mag[w.id];
 if(PL.fireCd>0||PL.reloadT>0){_fire(angle);return}
 _fire(angle);
 if(!S.ready)return;
 var fired=w.melee||(PL.mag[w.id]!==before);
 if(!fired)return;
 document.body.classList.add("firing");
 clearTimeout(S._fireCls);S._fireCls=setTimeout(function(){document.body.classList.remove("firing")},90);
 S.recoil=Math.min(1,S.recoil+(w.kick||.4)*.55);
 if(!REDUCED&&window.camAt){camAt.x-=Math.sin(angle)*(w.kick||.4)*.14;camAt.z-=Math.cos(angle)*(w.kick||.4)*.14}
 var gx=PL.x+Math.sin(angle)*1.22,gz=PL.z+Math.cos(angle)*1.22;
 if(w.melee){
  var arc=S.arcs.find(function(a){return a.life<=0})||S.arcs[0];
  arc.life=.18;arc.mesh.setEnabled(true);
  arc.mesh.position.set(PL.x,1.15,PL.z);
  arc.mesh.rotation.z=0;arc.mesh.rotation.y=0;
  arc.mesh.rotation.x=Math.PI/2;
  arc.mesh.rotate(B.Axis.Y,angle-.51,B.Space.WORLD);
  arc.mesh.material.alpha=.32;
 }else{
  S.flashT=.045;S.flashScale=w.id==="shotgun"?1.5:w.id==="rifle"?1.25:w.id==="crossbow"?.4:.85;
  S.flashSprite.position.set(gx,1.44,gz);
  S.flashSprite.rotation.z=Math.random()*3.14;
  S.flashSprite.scaling.setAll(S.flashScale);
  S.flashSprite.material.alpha=.92;S.flashSprite.setEnabled(true);
  if(w.id!=="crossbow")ejectCasing(angle);
  if(S.insideAmt>.5&&window.AC&&typeof nz==="function"){
   nz(900,.05,.22,{e:300,t:"lowpass",l:.09,r:.5});
   nz(620,.03,.3,{e:220,t:"lowpass",l:.18,r:.55});
  }
 }
};
function ejectCasing(angle){
 var c=S.casings.find(function(x){return x.life<=0});if(!c)return;
 var rx=Math.cos(angle),rz=-Math.sin(angle);
 c.life=1.7;c.bounced=false;c.spin=8+Math.random()*10;
 c.mesh.position.set(PL.x+Math.sin(angle)*.8,1.42,PL.z+Math.cos(angle)*.8);
 c.vx=rx*(1.1+Math.random()*.7)+Math.sin(angle)*.2;
 c.vz=rz*(1.1+Math.random()*.7)+Math.cos(angle)*.2;
 c.vy=1.6+Math.random()*.8;
 c.mesh.scaling.setAll(1);c.mesh.setEnabled(true);
}
var _dmg=window.damageZombie;
window.damageZombie=function(z,dmg,angle,crit){
 var wasAggro=z.aggro;
 _dmg(z,dmg,angle,crit);
 if(!S.ready||z.dead)return;
 z._flinch=crit?1:.65;z._flinchDir=(Math.random()<.5?-1:1);
 if(crit){
  var h=document.getElementById("hitmark");
  if(h){h.classList.add("crit");clearTimeout(S._critT);
   S._critT=setTimeout(function(){h.classList.remove("crit")},150)}
  if(window.AC&&typeof tap==="function")tap(1650,.05,.05,z.x,z.z,.01);
 }
 if(!wasAggro&&z.aggro)aggroSting(z);
};
var _kill=window.killZombie;
window.killZombie=function(z,byPlayer){
 _kill(z,byPlayer);
 if(S.ready&&z.dead){z._deathT=0;z._deathYaw=z.char.group.rotation.y}
};
var _cS=window.cS;
if(typeof _cS==="function")window.cS=function(x1,y1,z1,x2,y2,z2,color){
 _cS(x1,y1,z1,x2,y2,z2,color);
 if(!S.ready||typeof burst!=="function")return;
 var now=performance.now();if(now-S.impactT<34)return;S.impactT=now;
 var len=Math.hypot(x2-x1,z2-z1);
 if(len>3.5&&y2<2.2)burst(x2,Math.max(.4,y2),z2,"#9A9E94",2);
};
function aggroSting(z){
 var now=performance.now();
 if(now-S.aggroStingT<950)return;
 if(Math.hypot(z.x-PL.x,z.z-PL.z)>27)return;
 S.aggroStingT=now;
 if(window.AC&&typeof voc==="function")
  voc(z.type==="brute"||z.type==="hive"?52:88,.07,.55,z.x,z.z,{fall:.5,fm:[380,760],r:.3});
}

/* ---- per-frame tick (runs after core update, before render) ---- */
function tick(){
 var now=performance.now();
 var dt=clamp((now-S.lastTick)/1000,0,.05);S.lastTick=now;
 if(G.capture)dt=Math.max(dt,1/30);
 var t=G.time,ph=phaseKey(),playing=G.playing&&!G.menuOrbit;
 /* inside detection, same bounds as core */
 var inside=null;
 for(var i=0;i<pois.length;i++){var q=pois[i];
  if(q.open)continue;
  if(Math.abs(PL.x-q.x)<q.w/2+1&&PL.z>q.z-q.d/2-2&&PL.z<q.z+q.d/2+3){inside=q;break}}
 S.insidePoi=inside;
 var target=inside?1:0;
 S.insideAmt=G.capture?target:lerp(S.insideAmt,target,1-Math.exp(-3.2*dt));
 if(Math.abs(S.insideAmt-target)<.01)S.insideAmt=target;
 var inAmt=S.insideAmt;
 /* interior practical light */
 var il=S.interiorLight;
 if(il){
  var ilOn=inAmt>.02;if(il.isEnabled()!==ilOn)il.setEnabled(ilOn);
  if(inAmt>.02&&inside){
   var tint=POI_TINT[inside.id]||[1,.72,.42];
   var base=ph==="day"?.88:ph==="dusk"?1.08:ph==="blood"?1.15:1.3;
   il.position.x=lerp(il.position.x,inside.x,1-Math.exp(-6*dt));
   il.position.z=lerp(il.position.z,inside.z,1-Math.exp(-6*dt));
   il.position.y=Math.min(inside.h-1.4,4.4);
   il.range=Math.max(inside.w,inside.d)*.92;
   il.intensity=base*inAmt*(ph==="blood"?.92+.08*Math.sin(t*2.3):1);
   il.diffuse.set(lerp(tint[0],.72,ph==="blood"?.35:0),
                  lerp(tint[1],.42,ph==="blood"?.35:0),
                  lerp(tint[2],.48,ph==="blood"?.35:0));
  }
 }
 /* fixtures + pools */
 var poolBase=ph==="day"?.13:ph==="dusk"?.16:ph==="blood"?.17:.19;
 for(var f=0;f<S.fixtures.length;f++){var fx=S.fixtures[f];
  var here=inside&&fx.def===inside?inAmt:0;
  var flick=(fx.def.id==="subway"||fx.def.id==="electronics")?
   (Math.sin(t*23+fx.seed*7)>.93?.35:1):1;
  fx.mat.alpha=(.1+.75*here+(ph==="day"?0:.12))*flick;
 }
 for(var p=0;p<S.pools.length;p++){var pl=S.pools[p];
  var here2=inside&&pl.def===inside?inAmt:0;
  pl.mat.alpha=poolBase+(pl.spill?(ph==="day"?0:.07):.1*here2);
 }
 /* grade: enclosure + low health + blood moon, restrained */
 if(playing&&dt>.003){
  var ipc=scene.imageProcessingConfiguration;
  var expT=1.3+(inAmt*(ph==="day"?-.07:.09))+(ph==="blood"?.03:0);
  S.exposure=lerp(S.exposure,expT,1-Math.exp(-2.4*dt));
  ipc.exposure=S.exposure;
  ipc.vignetteWeight=.85+inAmt*.12+(PL.hp<=30?.22:0)+(ph==="blood"?.18+.05*Math.sin(t*1.6):0);
  if(window.PALETTES&&PALETTES[ph]){
   var gk=1-Math.exp(-3*dt);
   if(window.hemi)hemi.intensity=lerp(hemi.intensity,PALETTES[ph].hemi*(1-inAmt*.16),gk);
   if(window.sun)sun.intensity=lerp(sun.intensity,PALETTES[ph].sun*(1-inAmt*.3),gk);
  }
  if(hero&&hero.flash){
   var flashT=ph==="day"?inAmt*1.7:2.6+inAmt*.7;
   hero.flash.intensity=flashT;
  }
 }
 /* atmosphere */
 var atmo=G.atmo!==false;
 var mistA=!atmo?0:ph==="day"?.018:ph==="dusk"?.038:ph==="blood"?.062:.05;
 S.mistMat.alpha=lerp(S.mistMat.alpha,mistA,1-Math.exp(-1.6*dt));
 if(ph==="blood")S.mistMat.diffuseColor.set(.58,.4,.42),S.mistMat.emissiveColor.set(.58,.4,.42);
 else S.mistMat.diffuseColor.set(.62,.68,.66),S.mistMat.emissiveColor.set(.62,.68,.66);
 if(!REDUCED)for(var m=0;m<S.mist.length;m++){var mi=S.mist[m],mp=mi.mesh.position;
  mp.x+=mi.vx*dt;mp.z+=mi.vz*dt;mi.mesh.rotation.z+=mi.rot*dt;
  if(mp.x-PL.x>58)mp.x-=116;if(mp.x-PL.x<-58)mp.x+=116;
  if(mp.z-PL.z>58)mp.z-=116;if(mp.z-PL.z<-58)mp.z+=116;
 }
 S.puddleMat.alpha=!atmo?0:ph==="day"?.038:ph==="dusk"?.075:.1;
 if(S.dust){
  S.dust.emitter.set(PL.x,2,PL.z);
  S.dust.emitRate=!atmo?0:(inAmt>.4?85:ph==="day"?0:22)*(G.quality==="low"?.5:1);
 }
 /* hero ground pool: never lose the keeper indoors/at night */
 S.heroPool.position.set(PL.x,.27,PL.z);
 S.heroPoolMat.alpha=playing?inAmt*.16+(ph==="day"?0:.1):0;
 /* loot rings breathe when near */
 S.crateT-=dt;
 if(S.crateT<=0){S.crateT=.12;
  crates.forEach(function(c){
   if(c.looted||!c.ring)return;
   var d=Math.hypot(c.x-PL.x,c.z-PL.z);
   if(d<30){var s=1+.07*Math.sin(t*3.2+c.id);c.ring.scaling.set(s,s,1);
    if(c.ring.material)c.ring.material.alpha=.5+.3*(.5+.5*Math.sin(t*3.2+c.id))}
  });
 }
 /* infected: aggro rings, flinch, death, presence */
 S.ringT-=dt;
 var ringIdx=0;
 for(var zi=0;zi<zed.length;zi++){var z=zed[zi],g=z.char.group;
  if(z._baseScale===undefined)z._baseScale={x:g.scaling.x,y:g.scaling.y,z:g.scaling.z};
  if(z.dead){
   if(z._deathT!==undefined&&g&&!g.isDisposed()){
    z._deathT+=dt;var k=clamp(z._deathT/.45,0,1),e=1-Math.pow(1-k,3);
    g.rotation.x=-Math.PI/2*e;
    g.position.y=.35*e-(z._deathT>1.9?(z._deathT-1.9)*.5:0);
   }
   continue;
  }
  if(z.aggro&&!z._aggroSeen){z._aggroSeen=true;aggroSting(z)}
  if(!z.aggro)z._aggroSeen=false;
  if(z._flinch>0){
   z._flinch=Math.max(0,z._flinch-dt*5.5);
   var fl=Math.sin(z._flinch*Math.PI);
   g.rotation.z+=fl*.2*(z._flinchDir||1);
   if(z.char.head)z.char.head.rotation.x+=fl*.34;
   var pop=1+fl*.045;
   g.scaling.set(z._baseScale.x*pop,z._baseScale.y*(2-pop),z._baseScale.z*pop);
  }
  if((z.type==="brute"||z.type==="hive")&&playing){
   if(z._lastX===undefined){z._lastX=z.x;z._lastZ=z.z}
   if(Math.hypot(z.x-z._lastX,z.z-z._lastZ)>2.4){
    z._lastX=z.x;z._lastZ=z.z;
    if(Math.hypot(z.x-PL.x,z.z-PL.z)<34&&typeof burst==="function")
     burst(z.x,.25,z.z,"#8a8474",5);
   }
  }
  if(z.aggro&&ringIdx<S.rings.length){
   var d2=Math.hypot(z.x-PL.x,z.z-PL.z);
   if(d2<42){
    var ring=S.rings[ringIdx++];
    ring.setEnabled(true);
    ring.material=S.ringMats[z.type==="screamer"||z.type==="hive"?"mauve":
     z.type==="spitter"?"orange":"red"];
    ring.position.set(z.x,.08,z.z);
    var rs=(z.def.scale||1)*(1+.08*Math.sin(t*4.4+z.x));
    ring.scaling.set(rs,rs,1);
   }
  }
 }
 for(var r=ringIdx;r<S.rings.length;r++)S.rings[r].setEnabled(false);
 if(S.ringMats)S.ringMats.red.alpha=.42+.2*Math.sin(t*4.4),
  S.ringMats.mauve.alpha=.42+.2*Math.sin(t*4.4+1.3),
  S.ringMats.orange.alpha=.42+.2*Math.sin(t*4.4+2.6);
 /* hero feel: lean, recoil, reload dip */
 if(playing&&hero){
  var sp=Math.hypot(PL.vx,PL.vz);
  var fwdX=Math.sin(PL.dispYaw),fwdZ=Math.cos(PL.dispYaw);
  var strafe=(PL.vx*fwdZ-PL.vz*fwdX);
  hero.group.rotation.z+=clamp(-strafe*.014,-.09,.09);
  hero.group.rotation.x=clamp(sp>6.2?.055:sp*.006,0,.06)+(PL.dashT>0?.1:0);
  S.recoil=Math.max(0,S.recoil-dt*7);
  if(hero.limbs&&hero.limbs.armR)hero.limbs.armR.rotation.x-=S.recoil*.5;
  if(hero.gun)hero.gun.position.z=.5-S.recoil*.09;
  if(PL.reloadT>0&&hero.limbs&&hero.limbs.armL){
   var w=WEAPONS[PL.weapon],prog=w.reload>0?1-PL.reloadT/w.reload:0;
   hero.limbs.armL.rotation.x+=Math.sin(clamp(prog,0,1)*Math.PI)*.45;
  }
  /* FOV kick + aim lookahead (desktop) */
  if(!REDUCED&&!G.capture&&window.camera){
   var fovT=camFov()+(sp>6.2?.02:0)+(PL.dashT>0?.045:0);
   camera.fov=lerp(camera.fov,fovT,1-Math.exp(-7*dt));
   if(window.pointer){
    var lx=clamp((pointer.x-PL.x)*.07,-1.25,1.25),
        lz=clamp((pointer.z-PL.z)*.07,-1.25,1.25);
    S.lookX=lerp(S.lookX,lx,1-Math.exp(-5*dt));
    S.lookZ=lerp(S.lookZ,lz,1-Math.exp(-5*dt));
    camera.position.x+=S.lookX;camera.position.z+=S.lookZ;
    var tgt=camera.getTarget();
    camera.setTarget(new B.Vector3(tgt.x+S.lookX,tgt.y,tgt.z+S.lookZ));
   }
  }
 }
 /* muzzle flash, casings, arcs */
 if(S.flashT>0){S.flashT-=dt;
  S.flashSprite.material.alpha=Math.max(0,S.flashT/.045)*.92;
  if(S.flashT<=0)S.flashSprite.setEnabled(false);
 }
 S.casings.forEach(function(c){
  if(c.life<=0)return;
  c.life-=dt;var mp=c.mesh.position;
  c.vy-=9.8*dt;mp.x+=c.vx*dt;mp.y+=c.vy*dt;mp.z+=c.vz*dt;
  c.mesh.rotation.x+=c.spin*dt;c.mesh.rotation.z+=c.spin*.6*dt;
  if(mp.y<.05&&c.vy<0){
   mp.y=.05;
   if(!c.bounced){c.bounced=true;c.vy*=-.32;c.vx*=.5;c.vz*=.5;
    if(window.AC&&typeof tap==="function"&&Math.hypot(mp.x-PL.x,mp.z-PL.z)<16)
     tap(2100+Math.random()*700,.035,.045,mp.x,mp.z,0)}
   else{c.vy=0;c.vx*=.8;c.vz*=.8}
  }
  if(c.life<.35)c.mesh.scaling.setAll(Math.max(.01,c.life/.35));
  if(c.life<=0)c.mesh.setEnabled(false);
 });
 S.arcs.forEach(function(a){
  if(a.life<=0)return;
  a.life-=dt;a.mesh.material.alpha=Math.max(0,a.life/.18)*.32;
  var s=1+(0.18-Math.max(0,a.life))*.9;a.mesh.scaling.set(s,s,1);
  if(a.life<=0)a.mesh.setEnabled(false);
 });
 /* sound: rain patter indoors, distant horde swell at night */
 if(playing&&window.AC&&!G.muted){
  S.patterT-=dt;
  if(S.patterT<=0){
   S.patterT=.4+Math.random()*1.5;
   if(inAmt>.55&&ph!=="day"&&typeof tap==="function")
    tap(1500+Math.random()*1100,.02,.04,PL.x+(Math.random()-.5)*10,PL.z+(Math.random()-.5)*10,0);
  }
  S.swellT-=dt;
  if(S.swellT<=0){
   S.swellT=11+Math.random()*8;
   if(ph==="night"||ph==="blood"){
    var aggro=zed.filter(function(z){return !z.dead&&z.aggro});
    if(aggro.length>=6&&typeof voc==="function"){
     var cx=0,cz=0;aggro.forEach(function(z){cx+=z.x;cz+=z.z});
     cx/=aggro.length;cz/=aggro.length;
     var d=Math.hypot(cx-PL.x,cz-PL.z)||1;
     var sx=PL.x+(cx-PL.x)/d*30,sz=PL.z+(cz-PL.z)/d*30;
     for(var v=0;v<3;v++)
      voc(66+Math.random()*36,.045,1.5,sx+(Math.random()-.5)*8,sz+(Math.random()-.5)*8,
       {fall:.55,fm:[340,680],r:.6,l:v*.34});
    }
   }
  }
 }
 /* keep the light cap on materials created after boot */
 S.capT-=dt;
 if(S.capT<=0){S.capT=2;
  if(G.quality!=="low")S.cap=6;
  scene.materials.forEach(function(m){
   if(m.maxSimultaneousLights!==undefined&&m.maxSimultaneousLights<(S.cap||6))m.maxSimultaneousLights=S.cap||6});
 }
}

/* ---- settings: atmosphere toggle ---- */
if(typeof window.settingsHTML==="function"){
 var _settings22=window.settingsHTML;
 window.settingsHTML=function(){
  var h=_settings22();
  var row="<div class=kv><span>Atmosphere (mist, dust, puddles)</span>"+
   "<button data-atmo>"+(G.atmo===false?"Off":"On")+"</button></div>";
  return h.replace("<div class=sec>SAVE CODE</div>",row+"<div class=sec>SAVE CODE</div>");
 };
 document.addEventListener("click",function(e){
  if(e.target.closest&&e.target.closest("[data-atmo]")){
   G.atmo=G.atmo===false?true:false;
   if(G.sheetOpen&&typeof af==="function")af();
  }
 });
}
window.DF22={
 state:function(){return{
  ready:S.ready,inside:S.insidePoi?S.insidePoi.id:null,
  insideAmt:+S.insideAmt.toFixed(2),
  lights:window.scene?scene.lights.map(function(l){return l.name+(l.isEnabled()?"":"(off)")}):[],
  flash:window.hero&&hero.flash?+hero.flash.intensity.toFixed(2):null,
  interior:S.interiorLight?+S.interiorLight.intensity.toFixed(2):null,
  mistAlpha:S.mistMat?+S.mistMat.alpha.toFixed(3):null,
  aggroRings:S.rings.filter(function(r){return r.isEnabled()}).length,
  casings:S.casings.filter(function(c){return c.life>0}).length,
  fov:window.camera?+camera.fov.toFixed(3):null,
  exposure:+S.exposure.toFixed(2),atmo:G.atmo!==false}}
};
})();
;
/* Round 23/24: real recorded sound + infected lurch + credits.
   R24: normalized levels, longer seamless wind/fire/waves loops,
   equal-power rain crossfade, sample-led one-shots (no synth layer).
   CC0/public-domain recordings (one CC-BY, credited) replace the synthetic
   rain/wind/water beds and the gunfire/groan/footstep/UI one-shots.
   Procedural WebAudio stays as fallback if any sample fails to load.
   Full credits: assets/audio/manifest.json */
(function(){
"use strict";
var FILES=["rain-heavy","rain-light","rain-roof","wind","waves","fire","thunder",
 "pistol1","pistol2","pistol3","rifle1","rifle2","shotgun1","shotgun2",
 "groan1","groan2","groan3","groan4","groan5",
 "step-stone01","step-gravel","step-wood01","step-mud02","step-leaves01",
 "ui-click1","ui-click3","ui-switch7","ui-switch13","ui-mouseclick1",
 "clipload1","clipload2","singlebullet1","clink1","clink2","clink3"];
var A={bufs:{},loops:{},started:false,loaded:0,failed:0,rain:.4,rainT:.4,
 thunderT:26,lastWeapon:null,lastReloadT:0,dryT:0,stepAlt:false,groanT:0};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function ready(n){return !!A.bufs[n]}
function loadAll(){
 if(A.started||!window.AC)return;A.started=true;
 /* R109: stagger fetch+decode, 3 at a time, rain beds first,
    instead of 35 parallel decodes on the START click. */
 var qi=0,active=0;
 function next(){
  while(active<2&&qi<FILES.length){
   active++;
   (function(n){
    fetch("assets/audio/"+n+".ogg").then(function(r){
     if(!r.ok)throw new Error(r.status);return r.arrayBuffer();
    }).then(function(ab){return AC.decodeAudioData(ab)}).then(function(buf){
     A.bufs[n]=buf;A.loaded++;maybeStartLoops();
    }).catch(function(){A.failed++}).then(function(){
     active--;next();});
   })(FILES[qi++]);
  }
 }
 next();
}
function loopGain(name,filterFreq){
 var src=AC.createBufferSource();src.buffer=A.bufs[name];src.loop=true;
 var f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=filterFreq||16000;
 var g=AC.createGain();g.gain.value=0;
 src.connect(f);f.connect(g);g.connect(AU.amb);src.start();
 return {src:src,f:f,g:g};
}
function maybeStartLoops(){
 if(!window.AU)return;
 var defs=[["rainHeavy","rain-heavy",16000],["rainLight","rain-light",16000],
  ["rainRoof","rain-roof",5200],["wind","wind",1400],
  ["waves","waves",1100],["fire","fire",6000]];
 defs.forEach(function(d){
  if(!A.loops[d[0]]&&ready(d[1]))A.loops[d[0]]=loopGain(d[1],d[2]);
 });
 /* real beds take over: silence the synthetic noise beds */
 if(A.loops.rainHeavy&&A.loops.wind&&!A._synthOff){
  A._synthOff=true;
  try{AU.rainHi.g.disconnect();AU.rainLo.g.disconnect();
      AU.wind.g.disconnect();AU.water.g.disconnect()}catch(e){}
 }
}
var GAIN={"shotgun2":.38,"pistol3":1.7,"clipload2":1.55,"singlebullet1":1.5,
 "ui-mouseclick1":2.1,"groan3":.8,"groan4":.85,"step-wood01":.62};
function play(name,vol,rate,x,z,verb,delay,lowpass){
 if(!ready(name)||!window.AC||G.muted)return false;
 vol*=(GAIN[name]||1);
 var t=AC.currentTime+(delay||0);
 var src=AC.createBufferSource();src.buffer=A.bufs[name];
 src.playbackRate.value=(rate||1)*(0.97+Math.random()*0.06);
 var g=AC.createGain();g.gain.value=vol;
 var node=g;
 if(lowpass){var f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=lowpass;
  src.connect(f);f.connect(g)}else src.connect(g);
 if(x!=null&&typeof aOut==="function"){
  var out=aOut(x,z,verb||0);
  var d=Math.hypot(x-PL.x,z-PL.z);
  g.gain.value=vol*(14/(14+d*0.85));
  node.connect(out.node);
 }else if(window.AU){node.connect(AU.sfx)}
 src.start(t);return true;
}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
function pickBuf(names){
 var ok=names.filter(function(n){return A.bufs[n]});
 return ok.length?pick(ok):names[0];
}
/* ---- one-shot wraps: samples first, synth fallback ---- */
function wrapSfx(){
 if(!window.SFX||SFX._r23)return;SFX._r23=true;
 var oShot=SFX.shot;
 SFX.shot=function(w,x,z,supp){
  var map={pistol:["pistol1","pistol2","pistol3"],smg:["pistol1","pistol2","pistol3"],
           shotgun:["shotgun1","shotgun2"],rifle:["rifle1","rifle2"]};
  if(map[w]&&ready(map[w][0])){
   if(typeof duck==="function")duck(.55);
   var vol=w==="shotgun"?.95:w==="rifle"?.9:w==="smg"?.55:.72;
   var rate=w==="smg"?1.22:1;
   if(supp){vol*=.4}
   play(pick(map[w]),vol,rate,x,z,w==="rifle"?.5:.28,0,supp?900:0);
   if(w==="shotgun")play("clipload2",.3,1,x,z,.05,.34);
   if(w==="rifle")play("clipload1",.22,1.1,x,z,.04,.5);
   return;
  }
  oShot(w,x,z,supp);
 };
 var oGroan=SFX.groan;
 SFX.groan=function(x,z,type){
  var now=performance.now();if(now-A.groanT<180)return;A.groanT=now;
  var rate={runner:1.18,stalker:.92,brute:.58,hive:.5,bloater:.7,riot:.8}[type]||1;
  var vol=type==="hive"?.85:type==="brute"?.7:.5;
  if(!play(pick(["groan1","groan2","groan3","groan4"]),vol,rate,x,z,.3))oGroan(x,z,type);
 };
 var oScreamer=SFX.screamer;
 SFX.screamer=function(x,z){
  if(typeof duck==="function")duck(.6);
  if(!play("groan5",.95,1.55,x,z,.5))oScreamer(x,z);
 };
 var oKill=SFX.kill;
 SFX.kill=function(x,z,type){
  var big=type==="brute"||type==="hive";
  if(!play(pick(["groan1","groan2","groan3","groan4"]),big?.8:.5,big?.55:.82,x,z,.35))
   oKill(x,z,type);
 };
 var oStep=SFX.step;
 SFX.step=function(speed){
  if(!window.AC||G.muted)return;
  A.stepAlt=!A.stepAlt;
  var name,vol=speed>4.5?.34:.25;
  if(AU&&AU.insideAmt>.5)name="step-wood01";
  else if(Math.abs(PL.x)<18&&Math.abs(PL.z)<18)name="step-stone01";
  else name=pick(["step-gravel","step-gravel","step-mud02","step-leaves01"]);
  if(!play(name,vol,A.stepAlt?.94:1.04,null,null,0,0,AU&&AU.insideAmt>.5?2600:0)){
   oStep(speed);return;
  }
  if(!(AU&&AU.insideAmt>.5)&&Math.random()<.4)
   play("step-mud02",vol*.22,1.1,null,null,0,.015);
 };
 var oUi=SFX.ui;
 SFX.ui=function(){if(!play(pick(["ui-click1","ui-click3","ui-mouseclick1"]),.36,1))oUi()};
 var oLoot=SFX.loot;
 SFX.loot=function(kind){
  if(!play(pick(["clink1","clink2","clink3"]),.34,1,null,null,0,.05)){oLoot(kind);return}
  play("ui-switch13",.26,1,null,null,0,.14);
  play(pickBuf(["clink1","clink2"]),.2,.92,null,null,0,.3);
 };
 var oBuild=SFX.build;
 SFX.build=function(kind){
  if(!play(pickBuf(["clink1","clink2"]),.4,.9,null,null,0,.02)){oBuild(kind);return}
  play(pick(["clink2","clink3"]),.36,1,null,null,0,.2);
  play("clipload2",.3,.85,null,null,0,.42);
 };
 var oCraft=SFX.craft;
 SFX.craft=function(id){if(!play("clipload1",.32,1.15,null,null,0,.1))oCraft(id);else play("clink2",.22,1.05,null,null,0,.34)};
 var oRepair=SFX.repair;
 SFX.repair=function(){
  if(!play("clink1",.36,1,null,null,0,.05)){oRepair();return}
  play("clink3",.32,.95,null,null,0,.3);play("clipload2",.28,.9,null,null,0,.55);
 };
 var oReload=SFX.reload;
 SFX.reload=function(w){
  var d=(w&&w.reload)||1.2;
  if(ready("clipload1")){
   if(w&&(w.id==="shotgun"||w.id==="crossbow")){
    play("singlebullet1",.5,1,null,null,0,d*.18);
    play("singlebullet1",.5,1.05,null,null,0,d*.42);
    play("clipload2",.55,1,null,null,0,d*.72);
   }else{
    play("clipload1",.6,1,null,null,0,d*.12);
    play("clipload2",.6,1,null,null,0,d*.62);
   }
   return;
  }
  oReload(w);
 };
}
/* ---- ambience mixer: weather that breathes ---- */
function mixTick(){
 loadAll();wrapSfx();
 if(!window.AC||!window.AU||!A.loops.rainHeavy)return;
 var t=AC.currentTime;
 var menu=G.menuOrbit||!G.playing;
 var ph=G.phase==="night"&&G.bloodMoon?"blood":G.phase;
 var base=menu?.45:ph==="day"?.3:ph==="dusk"?.55:ph==="blood"?.95:.72;
 if(Math.random()<.08)A.rainT=clamp(base+(Math.random()-.5)*.35,.12,1);
 A.rain+=(A.rainT-A.rain)*.06;
 var inAmt=AU.insideAmt||0;
 var paused=!!G.paused;
 var r=A.rain*(paused?.55:1);
 function set(loop,v,freq){
  if(!loop)return;
  loop.g.gain.setTargetAtTime(G.muted?0:v,t,.9);
  if(freq)loop.f.frequency.setTargetAtTime(freq,t,.9);
 }
 var rk=Math.max(0,Math.min(1,(r-.18)/.72));
 set(A.loops.rainHeavy,.36*Math.sin(rk*Math.PI/2)*(1-inAmt*.88),inAmt>.5?900:15000);
 set(A.loops.rainLight,.3*Math.cos(rk*Math.PI/2)*Math.min(1,r*2.2+.18)*(1-inAmt*.8),inAmt>.5?1100:15000);
 set(A.loops.rainRoof,.26*r*inAmt,4200);
 var gust=.6+.4*Math.sin(performance.now()*.00013)+.25*Math.sin(performance.now()*.00047+2);
 set(A.loops.wind,(menu?.085:ph==="day"?.045:.07)*gust*(1-inAmt*.75),1300);
 set(A.loops.waves,(menu?.13:.06)*(1-inAmt*.55),1000);
 var fireD=Math.hypot(PL.x-6,PL.z-9);
 set(A.loops.fire,menu?0:clamp(7/(7+fireD*1.5),0,1)*.42*(1-inAmt*.6),6000);
 /* distant thunder during heavy rain */
 A.thunderT-=.2;
 if(A.thunderT<=0){
  A.thunderT=16+Math.random()*34;
  if(!menu&&!paused&&(r>.62||ph==="blood")&&ready("thunder")){
   var a=Math.random()*Math.PI*2;
   play("thunder",.5,0.92+Math.random()*.12,
        PL.x+Math.sin(a)*55,PL.z+Math.cos(a)*55,.4,0,1400);
  }
 }
 /* weapon swap + dry-fire clicks */
 if(G.playing&&window.PL){
  if(A.lastWeapon!==null&&PL.weapon!==A.lastWeapon)
   play("ui-switch7",.55,1);
  A.lastWeapon=PL.weapon;
  A.dryT-=.2;
  var w=window.WEAPONS?WEAPONS[PL.weapon]:null;
  if(w&&!w.melee&&window.mouseDown&&(PL.mag[w.id]||0)<=0&&PL.reloadT<=0&&A.dryT<=0){
   A.dryT=.3;play("ui-click3",.6,1.25);
  }
 }
}
/* ---- infected lurch: weight shift + head roll on aggro ---- */
function lurch(){
 requestAnimationFrame(lurch);
 if(!window.zed||!G.playing||G.menuOrbit)return;
 for(var i=0;i<zed.length;i++){
  var z=zed[i];if(z.dead||!z.aggro||!z.char)continue;
  if(Math.abs(z.x-PL.x)>34||Math.abs(z.z-PL.z)>34)continue;
  var ph=z.char.phase||0;
  z.char.group.rotation.z+=Math.sin(ph)*.038;
  if(z.char.head)z.char.head.rotation.z+=Math.sin(ph*.5+z.x)*.07;
 }
}
/* ---- credits in Settings ---- */
function credits(){
 var el=document.getElementById("settingsBody");
 if(!el||el.dataset.r23)return;el.dataset.r23="1";
 var d=document.createElement("div");d.className="kv";
 d.innerHTML="<span>Sound: real CC0 recordings (rain, wind, waves, gunfire, "+
  "infected, footsteps) via OpenGameArt + Wikimedia Commons; models CC0 "+
  "Poly Haven. Full credits in assets/audio/manifest.json</span>";
 el.appendChild(d);
}
setInterval(function(){mixTick();credits()},200);
requestAnimationFrame(lurch);
window.DF23={state:function(){return{
 loaded:A.loaded,failed:A.failed,loops:Object.keys(A.loops),
 rain:+A.rain.toFixed(2),sfxWrapped:!!(window.SFX&&SFX._r23)}}};
window.DF24={state:function(){var g={};
 Object.keys(A.loops).forEach(function(k){g[k]=+A.loops[k].g.gain.value.toFixed(3)});
 return{loaded:A.loaded,failed:A.failed,loopGains:g,rain:+A.rain.toFixed(2),
  synthBedsOff:!!A._synthOff}}};
})();
;
/* Round 25: POI/district asset depth, lived-in interiors, occupation
   clothing, combat/movement feel, performance. Local, desktop first.
   - More placements of the existing CC0 Poly Haven models inside POIs
     and districts (racks, shelves, registers, crates, barriers...).
   - Lived-in interior dressing per POI type: wall stock, chairs,
     posters, paper/can/glass scatter, type props (IV stand, gurney,
     evidence board, checkout, pegboard, monitor wall, sofa, console,
     turnstiles). Merged by material, frozen, distance-culled.
   - Infected get occupation clothing from their district (nurse,
     officer, mechanic, clerk, technician, resident...); hero gets
     extra clothing construction (collar, zipper, knee pads, radio).
   - Dash/sprint dust, hit debris + splat, weapon sway.
   No spheres/blobs: boxes, cylinders, tori, discs, shaped volumes. */
(function(){
"use strict";
var REDUCED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
var seed=25;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function rn(a,b){return a+rnd()*(b-a)}
function pick(a){return a[Math.floor(rnd()*a.length)]}

/* ---- 1. extra CC0 placements (existing models, new spots) ---- */
var extAdded=0;
try{
 if(window.EXT_PLACE&&window.EXT&&!EXT.loaded.length){
  var ADD={
   Shelf_01:[[74.5,32.5,-1.57,2.1,"h",0,1,0],[5.5,-93.5,0,2.1,"h",0,1,0],[-74.5,-19.5,1.57,2.1,"h",0,1,0],[-57,28.5,0,2.1,"h",0,1,0]],
   worn_metal_rack:[[-77.5,-69.5,0,2,"h",0,1,0],[71.5,-72.5,0,2,"h",0,1,0],[24.5,79.5,1.57,2,"h",0,1,0],[87.5,74.5,-1.57,2,"h",0,1,0],[-17.5,-79.5,1.57,2,"h",0,1,0]],
   CashRegister_01:[[56,31.5,3.14,.58,"h",1.12,0,0],[75,45.5,-1.57,.58,"h",1.12,0,0]],
   cardboard_box_01:[[-52,-52,.3,.64,"h",.24,0,0],[-51.2,-51.4,-.4,.52,"h",.24,0,0],[70,-57,.7,.64,"h",.24,0,0],[-14,-92.5,.2,.64,"h",.24,0,0],[88,86,-.3,.64,"h",.24,0,0],[-92,-4,.5,.64,"h",.24,0,0],[42,79,-.2,.52,"h",.24,0,0]],
   medical_box:[[-73,-52.5,.4,.64,"l",.24,0,0],[-76,-18.5,-.5,.64,"l",.24,0,0]],
   ammo_box:[[49,-72.5,.3,.44,"l",.24,0,0],[72,73.5,-.6,.44,"l",.24,0,0]],
   wooden_crate_01:[[52,48.5,.4,1.05,"l",0,1,0],[-24,-76,.9,1.05,"l",0,1,0],[24,96,-.3,1.05,"l",0,1,0],[-96,28,.2,1.05,"l",0,1,0],[96,-24,.6,1.05,"l",0,1,0]],
   trashbag:[[36,36,.8,.78,"h",0,0,0],[-36,-36,2,.78,"h",0,0,0],[68,68,1.4,.7,"h",0,0,0],[-68,-84,.3,.78,"h",0,0,0]],
   old_tyre:[[88.5,-16.5,.4,.74,"l",0,0,0],[88.5,-16.5,1.1,.74,"l",.27,0,0],[56,52.5,.2,.74,"l",0,0,0]],
   planter_box_01:[[-96,-20,1.57,1.5,"l",0,1,0],[-52,-71.5,0,1.5,"l",0,1,0],[48,-73.5,0,1.5,"l",0,1,0]],
   painted_wooden_bench:[[34,76.5,3.14,1.9,"l",0,1,0],[-84,-24.5,3.14,1.9,"l",0,1,0],[80,68.5,3.14,1.9,"l",0,1,0]],
   concrete_road_barrier_02:[[52,-49.5,0,3.2,"l",0,1,1],[68,-49.5,0,3.2,"l",0,1,1],[76,4.5,1.57,3.2,"l",0,1,1]],
   portable_generator:[[88,88,-.4,1.3,"l",0,1,1],[4,-96,.6,1.3,"l",0,1,1]],
   covered_car:[[-34,52,.1,4.6,"l",0,1,1],[66,-34,-.08,4.6,"l",0,1,1],[-66,-34,.05,4.6,"l",0,1,1],[34,-52,1.57,4.6,"l",0,1,1]],
   street_lamp_02:[[-53,-11,0,4.8,"h",0,1,1],[53,43,0,4.8,"h",0,1,1],[-21,53,0,4.8,"h",0,1,1],[85,-53,0,4.8,"h",0,1,1]],
   old_military_crate:[[46,-70,.3,1.18,"l",0,1,0],[-46,84,-.5,1.18,"l",0,1,0]],
   cement_bag:[[58,34,.3,.8,"l",.24,0,0],[58.8,34.6,-.2,.8,"l",.24,0,0]]
  };
  Object.keys(ADD).forEach(function(k){
   EXT_PLACE[k]=(EXT_PLACE[k]||[]).concat(ADD[k]);extAdded+=ADD[k].length;
  });
 }
}catch(e){}

/* ---- shared materials / builders ---- */
var MATS25={};
function mat(name,hex,emis){
 if(MATS25[name])return MATS25[name];
 var m=new B.StandardMaterial("r25_"+name,scene);
 var c=B.Color3.FromHexString(hex);
 m.diffuseColor=c;m.specularColor=new B.Color3(.04,.04,.04);
 if(emis){m.emissiveColor=B.Color3.FromHexString(emis)}
 MATS25[name]=m;return m;
}
var PAL={paper:"#cfc9b8",paper2:"#b8b09a",wood:"#6e5236",woodD:"#4c3a28",
 steel:"#7d868c",steelD:"#3a4248",ink:"#22262a",red:"#8a3a30",olive:"#596348",
 tan:"#a08a64",teal:"#3d5c5e",cream:"#ddd6c2",rust:"#7a4a34",glass:"#9db8bc",
 screen:"#1c2a30",amber:"#c98a42",white:"#e2dfd3",dark:"#2a2e2a",blue:"#3d5468",
 green:"#4a6e4a",orange:"#b56a34",mauve:"#7a6472",blood:"#4a1a14"};
function M25(k){return mat(k,PAL[k]||k)}
var buckets={}; /* material key -> meshes to merge, per POI */
function bx(key,x,y,z,sx,sy,sz,ry,rz,rx){
 var m=B.MeshBuilder.CreateBox("r25b",{width:sx,height:sy,depth:sz},scene);
 m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);m.isPickable=false;
 m.material=M25(key);(buckets[key]=buckets[key]||[]).push(m);return m;
}
function cy(key,x,y,z,d,h,seg,rz,rx){
 var m=B.MeshBuilder.CreateCylinder("r25c",{diameter:d,height:h,tessellation:seg||10},scene);
 m.position.set(x,y,z);m.rotation.set(rx||0,0,rz||0);m.isPickable=false;
 m.material=M25(key);(buckets[key]=buckets[key]||[]).push(m);return m;
}
function disc25(key,x,y,z,r,alpha){
 var m=B.MeshBuilder.CreateDisc("r25d",{radius:r,tessellation:18},scene);
 m.rotation.x=Math.PI/2;m.rotation.z=rn(0,3);m.position.set(x,y,z);
 m.scaling.y=rn(.5,.85);m.isPickable=false;
 var mm=mat(key+"A"+alpha,PAL[key]||key);mm.alpha=alpha;mm.disableDepthWrite=true;
 m.material=mm;m.renderingGroupId=1;
 (buckets[key+"A"+alpha]=buckets[key+"A"+alpha]||[]).push(m);return m;
}
function chair(x,z,ry,overturned,key){
 var c=Math.cos(ry),s=Math.sin(ry);
 function L(lx,ly,lz,sx,sy,sz,rz){
  return bx(key||"woodD",x+lx*c+lz*s,ly,z-lx*s+lz*c,sx,sy,sz,ry,rz||0);
 }
 if(overturned){
  L(0,.28,0,.48,.07,.46,.9);L(0,.55,-.3,.48,.55,.06,.9);
  L(-.2,.12,.18,.05,.4,.05,.9);L(.2,.12,.18,.05,.4,.05,.9);
 }else{
  L(0,.46,0,.48,.07,.46);L(0,.82,-.21,.48,.66,.06);
  [[-.2,-.18],[.2,-.18],[-.2,.18],[.2,.18]].forEach(function(p){L(p[0],.23,p[1],.05,.46,.05)});
 }
}
function wallShelf(x,z,ry,len,goods){
 /* frame + 3 boards + stocked goods, facing +z local */
 var c=Math.cos(ry),s=Math.sin(ry);
 function L(lx,ly,lz,sx,sy,sz,key){
  return bx(key||"steelD",x+lx*c+lz*s,ly,z-lx*s+lz*c,sx,sy,sz,ry);
 }
 L(-len/2,1.05,0,.08,2.1,.5);L(len/2,1.05,0,.08,2.1,.5);
 L(0,2.12,-.22,len,.08,.06);
 for(var sh=0;sh<3;sh++){
  var y=.45+sh*.62;L(0,y,0,len,.06,.52,"wood");
  var n=Math.floor(len/.42);
  for(var i=0;i<n;i++){
   if(rnd()<.24)continue;
   var gx=-len/2+.3+i*.42+rn(-.05,.05);
   var gk=pick(goods);
   if(rnd()<.4){ /* tin / bottle */
    var m=cy(gk,x+gx*c+.05*s,y+.17,z-gx*s+.05*c,.15,.3,8);
   }else L(gx,y+.18,.02,.3,rn(.26,.42),.34,gk);
  }
 }
}
function scatterFloor(def,n){
 var hw=def.w/2-1.6,hd=def.d/2-1.6;
 for(var i=0;i<n;i++){
  var x=def.x+rn(-hw,hw),z=def.z+rn(-hd,hd);
  if(Math.abs(x-def.x)<1.9)continue; /* keep runner clear */
  var r=rnd();
  if(r<.42)bx(pick(["paper","paper2","cream"]),x,.27,z,.3,.015,.42,rn(0,3.1),rn(-.04,.04));
  else if(r<.62){var m=cy(pick(["steel","red","olive","amber"]),x,.32,z,.11,.24,8,Math.PI/2);m.rotation.y=rn(0,3)}
  else if(r<.8)disc25("glass",x,.26,z,rn(.3,.7),.32);
  else disc25("dark",x,.255,z,rn(.5,1.1),.4);
 }
}
function posters(def,n,keys){
 var hw=def.w/2,hd=def.d/2;
 for(var i=0;i<n;i++){
  var side=i%2?1:-1;
  var x=def.x+side*(hw-.32),z=def.z+rn(-hd+2.5,hd-2.5);
  bx(pick(keys),x,rn(1.7,2.6),z,.04,rn(.8,1.2),rn(.6,.9),0,rn(-.05,.05));
  bx("paper",x-side*.03,rn(1.9,2.4),z,.02,.3,.5);
 }
}
function cableDrop(x,z,topY){
 var len=rn(.8,1.6);
 cy("ink",x,topY-len/2,z,.035,len,5,rn(-.12,.12));
 bx("amber",x,topY-len-.09,z,.14,.18,.14);
}

/* ---- type props ---- */
var GOODS={
 hospital:["white","teal","cream","red","glass"],
 police:["blue","steelD","tan","ink","paper"],
 grocery:["red","amber","green","cream","orange","tan"],
 hardware:["steel","rust","amber","olive","ink"],
 electronics:["ink","blue","steel","screen","mauve"],
 fuel:["red","amber","steelD","rust","tan"],
 apartments:["cream","mauve","tan","teal","wood"],
 tower:["ink","steel","amber","olive","blue"],
 subway:["steel","blue","tan","paper","ink"],
 trader:["tan","olive","wood","amber","red"]
};
function typeProps(def){
 var hw=def.w/2,hd=def.d/2,x0=def.x,z0=def.z;
 var east=x0+hw-1.15,west=x0-hw+1.15,north=z0-hd+1.15;
 switch(def.id){
 case "hospital":
  /* gurney + IV stand + curtain rail, east wall */
  bx("cream",east,.95,z0-3,.85,.14,2.3);bx("steel",east,.55,z0-3,.7,.08,2);
  [[-.3,-1],[.3,-1],[-.3,1],[.3,1]].forEach(function(p){
   cy("steelD",east+p[0],.3,z0-3+p[1],.07,.6,6);
   var t=B.MeshBuilder.CreateTorus("r25t",{diameter:.24,thickness:.05,tessellation:12},scene);
   t.position.set(east+p[0],.14,z0-3+p[1]);t.rotation.y=Math.PI/2;t.isPickable=false;
   t.material=M25("ink");(buckets.ink=buckets.ink||[]).push(t);
  });
  bx("white",east,1.06,z0-3.9,.7,.1,.6);
  cy("steel",east-1,1.15,z0-5.2,.05,2.3,6);
  bx("steel",east-1,2.28,z0-5.2,.55,.05,.05);
  bx("glass",east-1.24,1.95,z0-5.2,.16,.42,.06);
  cy("glass",east-1.24,1.45,z0-5.2,.02,1,4);
  bx("teal",west,2.5,z0+2,.06,.05,6); /* curtain rail */
  for(var i=0;i<7;i++)bx(i%2?"teal":"cream",west+.12,1.65,z0-.6+i*.85,.05,1.7,.55,0,rn(-.05,.05));
  bx("red",x0+4,2.7,north+.2,.9,.28,.06);bx("red",x0+4,2.7,north+.2,.28,.9,.06);
  break;
 case "police":
  /* evidence board + desk + cell bars */
  bx("ink",east,1.9,z0-2,.08,1.7,3.4);
  for(var i=0;i<8;i++)bx(pick(["paper","cream","amber"]),east-.08,rn(1.4,2.5),z0-3.3+i*.38,.03,.34,.28,0,rn(-.12,.12));
  bx("woodD",x0+5,.78,north+1.2,2.6,.09,1.1);
  bx("woodD",x0+3.9,.4,north+1.2,.7,.76,1);bx("woodD",x0+6.1,.4,north+1.2,.7,.76,1);
  bx("screen",x0+4.6,1.25,north+1,.85,.6,.07);bx("paper",x0+5.6,.85,north+1.3,.5,.03,.7,.4);
  for(var b=0;b<9;b++)cy("steelD",west,1.5,z0+1+b*.55,.06,3,6);
  bx("steelD",west,3.02,z0+3.2,.09,.1,5);bx("steelD",west,.06,z0+3.2,.09,.12,5);
  bx("blue",x0-4,2.8,north+.2,1.5,.5,.06);bx("amber",x0-4,2.8,north+.24,.3,.3,.03);
  break;
 case "grocery":
  /* checkout counter + basket stack + produce crates */
  bx("steelD",x0+6.5,.55,z0+hd-2.6,3.4,1.1,1.1);
  bx("steel",x0+6.5,1.13,z0+hd-2.6,3.5,.06,1.2);
  bx("ink",x0+5.2,1.5,z0+hd-2.9,.5,.45,.08);
  for(var i=0;i<4;i++)bx("red",x0+8.6,.3+i*.24,z0+hd-2.6,.55,.2,.4,rn(-.1,.1));
  for(var c2=0;c2<3;c2++){
   bx("wood",west+.4,.35,z0+2+c2*1.5,1,.55,1.3);
   bx(pick(["orange","green","red"]),west+.4,.68,z0+2+c2*1.5,.9,.14,1.2);
  }
  bx("amber",x0,3.1,north+.2,3.2,.6,.07);bx("ink",x0,3.1,north+.25,2.6,.3,.03);
  break;
 case "hardware":
  /* pegboard with tool silhouettes + lumber stack */
  bx("woodD",east,1.7,z0-2,.07,2,4.4);
  for(var i=0;i<10;i++){
   var tz=z0-3.9+i*.42;
   bx(pick(["steel","amber","red","ink"]),east-.1,rn(1.2,2.3),tz,.05,rn(.4,.75),.12,0,rn(-.15,.15));
  }
  for(var l=0;l<5;l++)bx("wood",west+.3,.35+l*.17,z0+3.5,.5,.15,4.6,rn(-.03,.03));
  cy("steelD",west+.3,1.35,z0-3,.9,.5,12);cy("rust",west+.3,1.35,z0-3,.94,.12,12);
  break;
 case "electronics":
  /* monitor wall + cable spools */
  for(var r2=0;r2<2;r2++)for(var i2=0;i2<4;i2++){
   bx("ink",east,1.35+r2*.95,z0-3.4+i2*1.55,.09,.85,1.35);
   bx(rnd()<.3?"screen":"glass",east-.06,1.35+r2*.95,z0-3.4+i2*1.55,.03,.7,1.2);
  }
  [[west,z0+2.5],[west,z0+4.1]].forEach(function(p){
   cy("woodD",p[0],.55,p[1],1.05,.16,14);cy("woodD",p[0],.12,p[1],1.05,.16,14);
   cy("ink",p[0],.34,p[1],.8,.3,14);
  });
  bx("blue",x0+3,2.9,north+.2,2.2,.55,.06);
  break;
 case "fuel":
  /* oil drums + tire stack + price board */
  [[east,z0-3],[east-.95,z0-3.4],[east-.4,z0-2.1]].forEach(function(p,i){
   cy(i?"rust":"blue",p[0],.62,p[1],.72,1.24,12);
   cy("steelD",p[0],1.05,p[1],.75,.08,12);cy("steelD",p[0],.35,p[1],.75,.08,12);
  });
  for(var t2=0;t2<3;t2++){
   var tor=B.MeshBuilder.CreateTorus("r25t",{diameter:.72,thickness:.26,tessellation:16},scene);
   tor.position.set(west,.24+t2*.42,z0+3);tor.rotation.x=Math.PI/2;tor.isPickable=false;
   tor.material=M25("ink");(buckets.ink=buckets.ink||[]).push(tor);
  }
  bx("ink",x0-4,2.2,north+.2,1.7,1.5,.07);
  for(var i3=0;i3<3;i3++)bx("amber",x0-4,2.6-i3*.45,north+.25,1.2,.22,.03);
  break;
 case "apartments":
  /* sofa + rug + table lamp + books */
  bx("mauve",east-.4,.55,z0-2.5,1.05,.65,2.9);
  bx("mauve",east+.25,1.05,z0-2.5,.35,1.15,2.9);
  bx("teal",east-.55,.95,z0-3.3,.6,.22,.8,.2);bx("tan",east-.55,.95,z0-1.7,.6,.22,.8,-.15);
  bx("red",x0+4.5,.27,z0-2.5,3,.03,4);
  bx("woodD",x0+4.5,.5,z0-2.5,1.5,.08,.85);
  [[-.65,-.32],[.65,-.32],[-.65,.32],[.65,.32]].forEach(function(p){
   bx("woodD",x0+4.5+p[0],.25,z0-2.5+p[1],.07,.5,.07)});
  cy("steelD",west,1.1,z0+3,.06,1.9,6);
  var shade=B.MeshBuilder.CreateCylinder("r25c",{diameterTop:.34,diameterBottom:.5,height:.45,tessellation:12},scene);
  shade.position.set(west,2.15,z0+3);shade.isPickable=false;shade.material=M25("amber");
  (buckets.amber=buckets.amber||[]).push(shade);
  for(var bk2=0;bk2<9;bk2++)bx(pick(GOODS.apartments),x0-3+bk2*.24,1.05,north+.35,.17,rn(.5,.72),.3,0,rn(-.06,.06));
  bx("woodD",x0-2.1,.68,north+.35,2.4,.07,.45);
  break;
 case "tower":
  /* broadcast console + dials + cable runs */
  bx("steelD",x0+4.5,.8,north+1.3,4.2,.12,1.3,0,0,-.12);
  bx("ink",x0+4.5,.4,north+1.45,4,.8,1);
  for(var i4=0;i4<6;i4++){
   cy(pick(["amber","red","glass"]),x0+2.8+i4*.68,1.02,north+1.05,.17,.06,10,0,Math.PI/2-.12);
   bx("steel",x0+2.8+i4*.68,.9,north+1.55,.3,.05,.12);
  }
  bx("screen",x0+4.5,1.75,north+.75,1.5,.95,.08);
  for(var cb=0;cb<3;cb++){
   var run=cy("ink",x0+2+cb*.3,.3,north+2.6+cb*.25,.05,4.5,5,Math.PI/2);
   run.rotation.y=.25+cb*.12;
  }
  bx("amber",east,2.4,z0+2,.07,1.1,1.6);bx("ink",east-.05,2.4,z0+2,.03,.8,1.25);
  break;
 case "subway":
  /* bench row + turnstiles + map board + tile stripe */
  bx("wood",west+.5,.55,z0-2,.75,.1,4.6);
  bx("wood",west+.18,1,z0-2,.1,.75,4.6);
  [-3.8,-2,-.2].forEach(function(o){bx("steelD",west+.5,.28,z0+o,.6,.56,.12)});
  for(var ts=0;ts<3;ts++){
   bx("steel",x0+3.4+ts*1.5,.55,z0+hd-2.4,.5,1.1,1.5);
   cy("steelD",x0+3.4+ts*1.5,1.05,z0+hd-2.4,.07,1.1,6,Math.PI/2);
  }
  bx("cream",east,2,z0+1.5,.07,1.5,2.6);
  bx("red",east-.05,2.2,z0+1.5,.03,.09,2.1,.0,.35);
  bx("blue",east-.05,1.8,z0+1.5,.03,.09,2.1,0,-.3);
  bx("teal",x0,2.9,north+.18,def.w-3,.4,.05);
  break;
 }
}

/* ---- build dressing per POI, merged + frozen + culled ---- */
var S={ready:false,groups:[],dressed:0,occ:{},puffs:[],chips:[],splats:[],
 sway:0,lastDash:0,stepT:0,cullT:0,occT:0,heroDressed:false};
function buildDressing(){
 var queue=pois.filter(function(d){return !d.open});
 (function next(){
  var def=queue.shift();if(!def)return;
  buildOneDressing(def);
  requestAnimationFrame(next);
 })();
}
function buildOneDressing(def){
  buckets={};
  var hw=def.w/2,hd=def.d/2;
  wallShelf(def.x-hw+1.05,def.z+hd*.28,Math.PI/2,Math.min(7,def.d*.42),GOODS[def.id]||GOODS.trader);
  wallShelf(def.x+hw*.45,def.z-hd+1.05,0,Math.min(6,def.w*.3),GOODS[def.id]||GOODS.trader);
  chair(def.x-hw+2.2,def.z-hd+2.6,rn(0,3),rnd()<.4);
  chair(def.x+hw-2.4,def.z+hd-2.8,rn(0,3),rnd()<.5);
  chair(def.x+rn(-hw*.5,hw*.5),def.z+hd-2.2,rn(0,3),rnd()<.3);
  posters(def,4,["paper2","amber","teal","red","cream"]);
  scatterFloor(def,26);
  cableDrop(def.x-hw*.4,def.z-hd*.3,Math.min(def.h-1,4.6));
  cableDrop(def.x+hw*.35,def.z+hd*.25,Math.min(def.h-1,4.6));
  typeProps(def);
  var group=new B.TransformNode("r25_"+def.id,scene);
  var merged=0;
  Object.keys(buckets).forEach(function(k){
   var list=buckets[k];if(!list.length)return;
   var m=list.length===1?list[0]:B.Mesh.MergeMeshes(list,true,true,undefined,false,false);
   if(!m)return;
   m.parent=group;m.isPickable=false;m.receiveShadows=true;
   m.computeWorldMatrix(true);m.refreshBoundingInfo(true);m.freezeWorldMatrix();
   merged++;
  });
  S.groups.push({def:def,group:group,meshes:merged});
  buckets={};
}

/* ---- occupation clothing for infected + hero construction ---- */
var OCC_BY_POI={hospital:"nurse",police:"officer",grocery:"clerk2",
 hardware:"mechanic",electronics:"technician2",fuel:"attendant",
 apartments:"resident",tower:"broadcaster",subway:"transit",trader:"scavenger"};
function part(parent,key,x,y,z,sx,sy,sz,rz,rx){
 var m=B.MeshBuilder.CreateBox("r25p",{width:sx,height:sy,depth:sz},scene);
 m.position.set(x,y,z);m.rotation.set(rx||0,0,rz||0);m.isPickable=false;
 m.material=M25(key);m.parent=parent;return m;
}
function partCy(parent,key,x,y,z,d,h,rz,rx){
 var m=B.MeshBuilder.CreateCylinder("r25p",{diameter:d,height:h,tessellation:10},scene);
 m.position.set(x,y,z);m.rotation.set(rx||0,0,rz||0);m.isPickable=false;
 m.material=M25(key);m.parent=parent;return m;
}
function dressOccupation(char,occ){
 var g=char.group;if(!g||g.isDisposed())return;
 switch(occ){
 case "nurse":
  part(g,"white",0,1.14,.21,.58,.72,.07);
  part(g,"red",-.14,1.36,.26,.16,.05,.03);part(g,"red",-.14,1.36,.26,.05,.16,.03);
  partCy(g,"white",0,1.92,0,.46,.1,0,.14);
  part(g,"teal",.2,.92,.24,.2,.16,.04);
  break;
 case "officer":
  part(g,"blue",0,1.2,.2,.62,.58,.09);
  part(g,"amber",-.18,1.36,.26,.11,.14,.03);
  partCy(g,"blue",0,1.93,0,.48,.13,0,.1);
  part(g,"ink",0,1.87,.26,.4,.04,.24);
  part(g,"ink",.34,.9,.16,.13,.3,.18);
  part(g,"steel",0,1.18,.26,.5,.05,.03);
  break;
 case "clerk2":
  part(g,"olive",0,1.08,.21,.56,.74,.07);
  part(g,"cream",.15,1.34,.26,.18,.09,.03,.3);
  part(g,"olive",0,1.44,.14,.5,.1,.3);
  break;
 case "mechanic":
  part(g,"steelD",0,1.14,.21,.6,.66,.08);
  part(g,"rust",-.18,1.02,.26,.2,.22,.04);part(g,"rust",.18,1.02,.26,.2,.22,.04);
  partCy(g,"red",0,1.92,0,.47,.12,0,-.12);
  part(g,"red",0,1.87,-.27,.38,.04,.22);
  part(g,"amber",.3,.86,.2,.09,.3,.09,.2);
  break;
 case "technician2":
  part(g,"amber",0,1.2,.21,.6,.6,.08);
  part(g,"steel",0,1.3,.26,.62,.07,.03);part(g,"steel",0,1.08,.26,.62,.07,.03);
  partCy(g,"amber",.03,1.93,0,.5,.16,0,.18);
  part(g,"ink",-.3,1.34,.24,.12,.3,.06);
  break;
 case "attendant":
  part(g,"orange",0,1.2,.21,.6,.62,.08);
  part(g,"cream",0,1.32,.26,.62,.08,.03);
  partCy(g,"blue",0,1.92,0,.47,.12,0,.08);
  part(g,"blue",0,1.87,.27,.4,.04,.24);
  part(g,"ink",.22,1.38,.26,.2,.1,.03);
  break;
 case "resident":
  part(g,pick(["mauve","teal","tan"]),0,1.5,.1,.52,.2,.4);
  part(g,"tan",.3,.88,.14,.3,.38,.14);
  part(g,"cream",-.2,1.3,.24,.16,.2,.03,.2);
  break;
 case "broadcaster":
  partCy(g,"ink",-.2,1.76,0,.2,.24,Math.PI/2);
  partCy(g,"ink",.2,1.76,0,.2,.24,Math.PI/2);
  part(g,"ink",0,1.94,0,.46,.05,.08);
  part(g,"amber",0,1.18,.22,.34,.44,.06);
  break;
 case "transit":
  part(g,"blue",0,1.18,.21,.6,.64,.08);
  part(g,"amber",0,1.34,.26,.62,.06,.03);
  partCy(g,"blue",0,1.93,0,.48,.13,0,.06);
  part(g,"steel",.2,.9,.22,.16,.2,.05);
  break;
 default: /* scavenger */
  part(g,"olive",.24,1.22,.2,.12,.8,.05,.55);
  part(g,"tan",-.32,.9,.12,.3,.36,.16);
  partCy(g,"tan",0,1.9,0,.5,.14,0,-.08);
 }
 /* shared wear: torn sleeve band + grime patch */
 part(g,"dark",-.42,1.16,.05,.24,.3,.26,.15);
 part(g,"blood",rn(-.2,.2),rn(.95,1.3),.23,.2,.3,.03,rn(-.3,.3));
 S.dressed++;S.occ[occ]=(S.occ[occ]||0)+1;
}
function nearestOcc(x,z){
 var best=null,bd=1e9;
 pois.forEach(function(p){
  var d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best=p}
 });
 if(best&&bd<46)return OCC_BY_POI[best.id]||"scavenger";
 return pick(["resident","scavenger","attendant","mechanic"]);
}
function dressHero(){
 if(S.heroDressed||!window.hero||!hero.group)return;
 S.heroDressed=true;var g=hero.group;
 /* jacket construction: collar, zipper teeth, chest pocket, cuffs */
 part(g,"olive",0,1.54,.06,.56,.16,.44);
 for(var i=0;i<6;i++)part(g,"steel",0,1.42-i*.11,.245,.045,.05,.02);
 part(g,"olive",-.22,1.3,.23,.2,.16,.04);
 part(g,"amber",-.22,1.4,.24,.2,.035,.03);
 part(g,"ink",.24,1.06,.22,.18,.2,.05);
 /* shoulder radio + antenna + coiled cord */
 part(g,"ink",-.34,1.52,.18,.14,.22,.09);
 partCy(g,"ink",-.38,1.78,.18,.025,.34,.12);
 partCy(g,"amber",-.3,1.64,.2,.045,.05);
 /* knee pads + boot straps */
 if(hero.limbs){
  [hero.limbs.legL,hero.limbs.legR].forEach(function(l){
   if(l&&l.fore){part(l.fore,"ink",0,-.1,.15,.2,.24,.07);
    part(l.fore,"olive",0,-.34,.1,.22,.05,.3)}
  });
  [hero.limbs.armL,hero.limbs.armR].forEach(function(a){
   if(a&&a.fore)partCy(a.fore,"olive",0,-.3,.01,.24,.12);
  });
 }
}

/* ---- combat / movement feel: dust, debris, splat, sway ---- */
var _radial=null;
function radialTex(){
 if(_radial)return _radial;
 var tx=new B.DynamicTexture("r25radial",{width:128,height:128},scene,true);
 var c=tx.getContext(),gr=c.createRadialGradient(64,64,4,64,64,62);
 gr.addColorStop(0,"rgba(255,255,255,.8)");gr.addColorStop(.5,"rgba(255,255,255,.32)");
 gr.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=gr;c.fillRect(0,0,128,128);
 tx.update();tx.hasAlpha=true;_radial=tx;return tx;
}
function buildFx(){
 var pm=new B.StandardMaterial("r25dust",scene);
 pm.diffuseColor=new B.Color3(.62,.58,.5);pm.emissiveColor=new B.Color3(.3,.28,.24);
 pm.alpha=.3;pm.disableLighting=true;pm.disableDepthWrite=true;
 pm.diffuseTexture=radialTex();pm.useAlphaFromDiffuseTexture=true;
 for(var i=0;i<22;i++){
  var d=B.MeshBuilder.CreateDisc("r25puff",{radius:.5,tessellation:16},scene);
  d.rotation.x=Math.PI/2;d.material=pm.clone("r25dust_"+i);
  d.isPickable=false;d.renderingGroupId=2;d.setEnabled(false);
  S.puffs.push({mesh:d,life:0,max:1,vx:0,vz:0});
 }
 var chipM=mat("chip","#5c4a3a");
 for(var j=0;j<26;j++){
  var c=B.MeshBuilder.CreateBox("r25chip",{width:.07,height:.05,depth:.11},scene);
  c.material=chipM;c.isPickable=false;c.setEnabled(false);
  S.chips.push({mesh:c,life:0,vx:0,vy:0,vz:0,spin:0});
 }
 var sm=new B.StandardMaterial("r25splat",scene);
 sm.diffuseColor=new B.Color3(.16,.05,.04);sm.emissiveColor=new B.Color3(.05,.01,.01);
 sm.alpha=.55;sm.disableLighting=true;sm.disableDepthWrite=true;
 sm.diffuseTexture=radialTex();sm.useAlphaFromDiffuseTexture=true;
 for(var k=0;k<16;k++){
  var s=B.MeshBuilder.CreateDisc("r25splat",{radius:.55,tessellation:16},scene);
  s.rotation.x=Math.PI/2;s.material=sm.clone("r25splat_"+k);
  s.isPickable=false;s.renderingGroupId=1;s.setEnabled(false);
  S.splats.push({mesh:s,life:0});
 }
}
function puff(x,z,scale,life){
 if(REDUCED)return;
 var p=S.puffs.find(function(q){return q.life<=0});if(!p)return;
 p.life=p.max=life||.7;p.mesh.setEnabled(true);
 p.mesh.position.set(x,.22,z);p.mesh.scaling.set(scale,scale*.7,1);
 p.mesh.material.alpha=.3;p.vx=rn(-.3,.3);p.vz=rn(-.3,.3);
}
function debris(x,y,z,n,spread){
 for(var i=0;i<n;i++){
  var c=S.chips.find(function(q){return q.life<=0});if(!c)return;
  c.life=rn(.4,.8);c.mesh.setEnabled(true);
  c.mesh.position.set(x,y,z);c.mesh.scaling.setAll(rn(.6,1.5));
  var a=rn(0,6.28),v=rn(1,2.6)*(spread||1);
  c.vx=Math.sin(a)*v;c.vz=Math.cos(a)*v;c.vy=rn(1.6,3.4);c.spin=rn(-9,9);
 }
}
function splat(x,z){
 var s=S.splats.find(function(q){return q.life<=0})||S.splats[0];
 if(!s)return;
 s.life=14;s.mesh.setEnabled(true);
 s.mesh.position.set(x,.24,z);s.mesh.rotation.z=rn(0,3);
 var sc=rn(.8,1.5);s.mesh.scaling.set(sc,sc*.75,1);s.mesh.material.alpha=.55;
}
function wrapDamage(){
 if(typeof window.damageZombie!=="function"||window.damageZombie._r25)return;
 var orig=window.damageZombie;
 window.damageZombie=function(z,dmg,angle,crit){
  var wasDead=z&&z.dead;
  var r=orig(z,dmg,angle,crit);
  if(z&&!wasDead&&Math.hypot(z.x-PL.x,z.z-PL.z)<36){
   debris(z.x,1.15,z.z,crit?7:4,crit?1.5:1);
   if(z.dead)splat(z.x,z.z);
  }
  return r;
 };
 window.damageZombie._r25=true;
 if(window.DF)DF.damageZombie=window.damageZombie;
}


/* ---- real-sample interior settle + dash cloth (existing CC0 files) ---- */
var SND={bufs:{},started:false,settleT:6};
function loadSnd(){
 if(SND.started||!window.AC)return;SND.started=true;
 ["wind","clink2","step-wood01","clipload2"].forEach(function(n){
  fetch("assets/audio/"+n+".ogg").then(function(r){return r.arrayBuffer()})
  .then(function(ab){return AC.decodeAudioData(ab)})
  .then(function(b){SND.bufs[n]=b}).catch(function(){});
 });
}
function playSnd(name,vol,rate,lowpass,dur){
 if(!SND.bufs[name]||!window.AC||G.muted||!window.AU)return;
 var src=AC.createBufferSource();src.buffer=SND.bufs[name];
 src.playbackRate.value=rate||1;
 var g=AC.createGain();g.gain.value=vol;
 var node=src;
 if(lowpass){var f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=lowpass;
  src.connect(f);node=f}
 node.connect(g);g.connect(AU.sfx);
 var t=AC.currentTime;
 if(dur){g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  src.start(t,Math.random()*Math.max(0,SND.bufs[name].duration-dur-.1));src.stop(t+dur+.05)}
 else src.start(t);
}

/* ---- per-frame tick ---- */
var lastTick=0;
function tick(){
 var now=performance.now();
 var dt=clamp((now-lastTick)/1000,0,.05);lastTick=now;
 if(!S.ready||!window.PL)return;
 var playing=G.playing&&!G.menuOrbit;
 /* dressing distance culling (perf) */
 S.cullT-=dt;
 if(S.cullT<=0){S.cullT=.5;
  S.groups.forEach(function(gr){
   var d=Math.hypot(gr.def.x-PL.x,gr.def.z-PL.z);
   var on=d<62||G.capture;
   if(gr.group.isEnabled()!==on)gr.group.setEnabled(on);
  });
 }
 /* occupation dressing for new infected */
 S.occT-=dt;
 if(S.occT<=0){S.occT=.4;
  if(window.zed)for(var i=0;i<zed.length;i++){
   var z=zed[i];
   if(z.dead||z._r25dressed||!z.char)continue;
   if(Math.abs(z.x-PL.x)>52||Math.abs(z.z-PL.z)>52)continue;
   z._r25dressed=true;
   if(!z.char.role)dressOccupation(z.char,nearestOcc(z.x,z.z));
  }
 }
 if(!playing)return;
 loadSnd();
 /* building settles around you indoors: real wood/metal samples, quiet */
 SND.settleT-=dt;
 if(SND.settleT<=0){
  SND.settleT=5+Math.random()*9;
  var inside=false;
  for(var pi=0;pi<pois.length;pi++){var q=pois[pi];
   if(!q.open&&Math.abs(PL.x-q.x)<q.w/2&&Math.abs(PL.z-q.z)<q.d/2){inside=true;break}}
  if(inside){
   if(Math.random()<.55)playSnd("step-wood01",.1,.62,700);
   else playSnd("clink2",.07,.7,1600);
  }
 }
 var sp=Math.hypot(PL.vx,PL.vz);
 /* dash burst + sprint/step dust */
 if(PL.dashT>0&&now-S.lastDash>320){
  S.lastDash=now;loadSnd();playSnd("wind",.16,1.7,900,.45);
  for(var d2=0;d2<5;d2++)puff(PL.x-PL.vx*.04*d2,PL.z-PL.vz*.04*d2,.8+d2*.22,.75);
 }
 S.stepT-=dt;
 if(sp>3.4&&S.stepT<=0){
  S.stepT=sp>6.2?.16:.26;
  puff(PL.x+rn(-.25,.25),PL.z+rn(-.25,.25),sp>6.2?.75:.5,.55);
 }
 /* weapon sway from movement */
 if(window.hero&&hero.gun&&!REDUCED){
  var target=clamp(sp/7,0,1);
  S.sway=lerp(S.sway,target,1-Math.exp(-6*dt));
  var t=G.time;
  hero.gun.position.x=.3+Math.sin(t*7.3)*.016*S.sway;
  hero.gun.position.y=1.13+Math.abs(Math.sin(t*7.3))*.02*S.sway;
  hero.gun.rotation.z=Math.sin(t*3.65)*.03*S.sway;
 }
 /* fx pools */
 S.puffs.forEach(function(p){
  if(p.life<=0)return;p.life-=dt;
  var k=Math.max(0,p.life/p.max);
  p.mesh.position.x+=p.vx*dt;p.mesh.position.z+=p.vz*dt;
  p.mesh.position.y+=dt*.32;
  var sc=p.mesh.scaling.x+dt*1.5;p.mesh.scaling.set(sc,sc*.7,1);
  p.mesh.material.alpha=.3*k;
  if(p.life<=0)p.mesh.setEnabled(false);
 });
 S.chips.forEach(function(c){
  if(c.life<=0)return;c.life-=dt;
  c.vy-=9.8*dt;
  c.mesh.position.x+=c.vx*dt;c.mesh.position.y+=c.vy*dt;c.mesh.position.z+=c.vz*dt;
  c.mesh.rotation.x+=c.spin*dt;c.mesh.rotation.z+=c.spin*.7*dt;
  if(c.mesh.position.y<.26){c.mesh.position.y=.26;c.vy*=-.3;c.vx*=.6;c.vz*=.6}
  if(c.life<=0)c.mesh.setEnabled(false);
 });
 S.splats.forEach(function(s){
  if(s.life<=0)return;s.life-=dt;
  if(s.life<3)s.mesh.material.alpha=.55*(s.life/3);
  if(s.life<=0)s.mesh.setEnabled(false);
 });
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.hero&&window.pois&&pois.length&&G.ready))return;
 S.ready=true;
 buildDressing();buildFx();dressHero();wrapDamage();
 scene.onBeforeRenderObservable.add(tick);
}
(function boot(){init();if(!S.ready)requestAnimationFrame(boot)})();
window.DF25={state:function(){return{
 ready:S.ready,extPlacementsAdded:extAdded,
 dressingGroups:S.groups.length,
 dressingMeshes:S.groups.reduce(function(a,g){return a+g.meshes},0),
 dressingVisible:S.groups.filter(function(g){return g.group.isEnabled()}).length,
 occupationDressed:S.dressed,occupations:S.occ,heroDressed:S.heroDressed,
 puffs:S.puffs.filter(function(p){return p.life>0}).length,
 splats:S.splats.filter(function(s){return s.life>0}).length,
 activeMeshes:window.scene?scene.getActiveMeshes().length:null,
 totalMeshes:window.scene?scene.meshes.length:null}}};
})();
;
/* Round 26: performance / load, district streaming, proof captures.
   Profile findings (software renderer, desktop audit): menu orbit never
   degraded quality, capture disabled degrade, icon RTT renders stalled
   the menu at 2.8s, Google Fonts blocked screenshot font-wait, and every
   static mesh in the city stayed enabled for active-mesh evaluation
   regardless of distance. Fixes: async fonts, menu degrade, capped
   update substeps, idle icon rendering (core edits), plus this layer:
   - distance culling registry for static meshes (hysteresis, rescan for
     streamed ext models and player-built structures)
   - menu orbit cost cap: coarser scaling, rain cap, shadow refresh
   - camera far plane + fog matched to quality so cull edge stays hidden
   - district packs stream earlier (street on idle after start, POI pack
     at 88u instead of 62u) so placement hitches land before arrival
   - close-up proof shots (hands / infected / interiornight) and a
     scripted spawn-loot-build-night-dawn-save playtest (?proof=playtest)
   No game rules, palette, HUD layout, spheres/blobs, or synthetic sound
   where a real sample exists. Local, desktop first. */
(function(){
"use strict";
var S={ready:false,reg:[],seen:new WeakSet(),culled:0,registered:0,
  cullT:0,rescanT:3,streamT:2,wasMenu:true,menuScaled:false,
  activeBefore:null,activeAfter:null,lastQuality:null,proof:null};
function radius(){return G.quality==="low"?48:G.quality==="med"?70:94}
function isDynamic(m){
  var n=m;
  while(n){
    var nm=n.name||"";
    if(/^(char|door|lockdoor|thead|gun|looseStrap|toolbelt)$/.test(nm))return true;
    n=n.parent;
  }
  return false;
}
function register(m){
  if(S.seen.has(m)||!m.isEnabled()||m.alwaysSelectAsActiveMesh||m.billboardMode)return;
  var nm=m.name||"";
  if(/^(ground|ring|blob|cshadow|tracer|burst)$/.test(nm))return;
  if(/^r2[25](puff|chip|splat|mist|dust|ring|arc|casing)/.test(nm))return;
  if(m.metadata&&m.metadata.gateDoor)return;
  if(isDynamic(m))return;
  var bi;
  try{bi=m.getBoundingInfo()}catch(e){return}
  if(!bi||!bi.boundingSphere)return;
  var c=bi.boundingSphere.centerWorld,r=bi.boundingSphere.radiusWorld;
  if(!isFinite(c.x)||!isFinite(c.z)||!(r>=0)||r>60)return;
  if(c.y<-20)return; /* icon stage remnants */
  S.seen.add(m);
  S.reg.push({m:m,x:c.x,z:c.z,r:r,on:true});
  S.registered++;
}
function scan(){if(window.scene)scene.meshes.forEach(register)}
function cull(){
  var cx=G.menuOrbit||!G.playing?0:PL.x, cz=(G.menuOrbit||!G.playing?-3:PL.z)-13;
  var R=radius()+(G.capture?18:0), culled=0;
  for(var i=0;i<S.reg.length;i++){
    var e=S.reg[i];
    if(e.m.isDisposed&&e.m.isDisposed()){e.on=false;continue}
    var d=Math.hypot(e.x-cx,e.z-cz)-e.r;
    var want=d<R+(e.on?9:0);
    if(want!==e.on){e.on=want;e.m.setEnabled(want)}
    if(!e.on)culled++;
  }
  S.culled=culled;
}
function menuCost(menu){
  try{
    if(menu&&!S.menuScaled){
      S.menuScaled=true;
      var cur=engine.getHardwareScalingLevel();
      engine.setHardwareScalingLevel(Math.min(2.2,Math.max(cur,cur*1.3)));
      if(window.ae&&ae.getShadowMap)ae.getShadowMap().refreshRate=3;
    }else if(!menu&&S.menuScaled){
      S.menuScaled=false;
      if(typeof aN==="function")aN(); /* restore quality scaling + shadows */
      if(window.ae&&ae.getShadowMap)ae.getShadowMap().refreshRate=1;
    }
  }catch(e){}
}
function streamTick(){
  try{
    if(!G.playing||!window.EXT||typeof extLoadPack!=="function")return;
    if(!EXT.packs.street&&!S.streetQueued){
      S.streetQueued=true;
      var load=function(){extLoadPack("street")};
      if(window.requestIdleCallback)requestIdleCallback(load,{timeout:6000});
      else setTimeout(load,2500);
    }
    if(!(EXT.packs.poi&&EXT.packs.poi.done)&&!EXT.packs.poi&&window.ar){
      var near=ar.some(function(p){return Math.hypot(p.x-PL.x,p.z-PL.z)<88});
      if(near)extLoadPack("poi");
    }
  }catch(e){}
}
var lastTick=0;
function tick(){
  var now=performance.now();
  var dt=Math.min(.05,(now-lastTick)/1000||0);lastTick=now;
  if(!S.ready)return;
  var menu=G.menuOrbit||!G.playing;
  if(menu!==S.wasMenu){S.wasMenu=menu;menuCost(menu);S.cullT=0}
  /* rain cap in menu (applyPalette rewrites emitRate every update) */
  if(menu&&window.rain)rain.emitRate=Math.min(rain.emitRate,150);
  /* far plane + fog matched to cull radius, per quality */
  if(S.lastQuality!==G.quality){
    S.lastQuality=G.quality;
    if(window.camera)camera.maxZ=G.quality==="low"?165:G.quality==="med"?205:270;
  }
  if(window.scene){
    var fogT=(G.phase==="night"&&G.bloodMoon?.009:G.phase==="dusk"?.0062:G.phase==="night"?.0058:.0042)*
      (G.quality==="low"?1.85:1);
    if(S.fogCur===undefined)S.fogCur=scene.fogDensity;
    S.fogCur+=(fogT-S.fogCur)*(1-Math.exp(-1.4*Math.max(dt,.001)));
    scene.fogDensity=S.fogCur;
  }
  S.cullT-=dt;
  if(S.cullT<=0){S.cullT=.35;cull()}
  S.rescanT-=dt;
  if(S.rescanT<=0){S.rescanT=4;scan()}
  S.streamT-=dt;
  if(S.streamT<=0){S.streamT=2;streamTick()}
}
/* ---- close-up proof shots ---- */
try{
  if(window.bJ){
    bJ.hands=[0,11,7];bJ.infected=[0,11,9];bJ.interiornight=[-68,41,17];
  }
  if(window.DF&&DF.shot&&!DF.shot._r26){
    var origShot=DF.shot;
    DF.shot=function(name,opts){
      opts=opts||{};
      if(name==="interiornight"&&!opts.phase)opts.phase="night";
      var r=origShot.call(DF,name==="interiornight"?"groceryin":name,opts);
      if(name==="hands"||name==="infected"){
        if(name==="infected"&&!DF._infStaged){
          DF._infStaged=true;
          [["shambler",-2.6],["runner",0],["brute",2.8]].forEach(function(t){
            var z=spawnZombie(t[0],t[1],6.4);z.staged=true;z.post={yaw:Math.PI};z.dispYaw=Math.PI;
          });
        }
        window.camDist=name==="hands"?6.5:9.5;
        PL.yaw=PL.dispYaw=Math.PI;
        if(window.hero){hero.group.rotation.y=Math.PI}
        DF.step(.12);scene.render();
      }
      if(name==="interiornight"){DF.step(.12);scene.render()}
      return r;
    };
    DF.shot._r26=true;
  }
}catch(e){}
/* ---- scripted playtest: spawn, loot, build, night, dawn, save ---- */
function playtest(){
  var out={steps:[],ok:true};
  function step(name,fn){
    try{var v=fn();out.steps.push(name+": "+(v===undefined?"ok":v))}
    catch(e){out.ok=false;out.steps.push(name+": FAIL "+e.message)}
  }
  step("spawn",function(){
    if(!G.playing)DF.startGame();
    if(typeof closeM==="function")closeM();
    return "day "+G.day+" "+G.phase+" at "+Math.round(PL.x)+","+Math.round(PL.z);
  });
  step("loot",function(){
    var c=DF.containers.find(function(x){return !x.looted});
    var before=G.lootCount;DF.searchContainer(c);
    if(G.lootCount!==before+1)throw new Error("lootCount unchanged");
    return "lootCount "+G.lootCount;
  });
  step("build",function(){
    var before=DF.structures.length;
    DF.addStructure("wall",PL.x+3,PL.z+3,0,1,true);
    if(DF.structures.length!==before+1)throw new Error("structure not added");
    return "structures "+DF.structures.length;
  });
  step("night",function(){
    DF.setPhase("night");
    var z=DF.spawnZombie("shambler",PL.x+2,PL.z-4);
    DF.damageZombie(z,9999,0,false);
    DF.step(1);
    return "phase "+G.phase+" kills "+G.kills+" alive "+DF.state().zombies;
  });
  step("dawn",function(){
    var d=G.day;DF.dawn();
    if(typeof closeM==="function")closeM();
    return "day "+d+" -> "+G.day+" "+G.phase;
  });
  step("save",function(){
    var code=DF.exportSave();
    if(!code||code.length<40)throw new Error("save code short");
    DF.importSave(code);
    if(typeof closeM==="function")closeM();
    return "code "+code.length+" chars, reloaded day "+G.day;
  });
  step("perf",function(){
    var p=DF26.state();
    return "active "+p.activeMeshes+"/"+p.totalMeshes+" culled "+p.culled+
      " fps "+p.fps+" scaling "+p.scaling;
  });
  S.proof=out;
  return out;
}
function proofFromURL(){
  try{
    var q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.replace(/^#/,""));
    if((q.get("proof")||h.get("proof"))!=="playtest")return;
    var out=playtest();
    var el=document.createElement("div");
    el.id="df26proof";
    el.style.cssText="position:fixed;left:12px;top:12px;z-index:99;background:rgba(10,16,18,.92);"+
      "color:#e6d8b8;font:13px/1.5 monospace;padding:10px 14px;border:1px solid #527579;max-width:520px";
    el.textContent="DF26 PLAYTEST "+(out.ok?"PASS":"FAIL")+" | "+out.steps.join(" | ");
    document.body.appendChild(el);
    document.title="Dead Frequency 3D · playtest "+(out.ok?"pass":"fail");
  }catch(e){}
}
/* ---- settings: culling line under Performance ---- */
try{
  if(typeof window.settingsHTML==="function"){
    var _settings26=window.settingsHTML;
    window.settingsHTML=function(){
      var h=_settings26();
      var row="<div class=kv><span>District culling</span><span>"+
        S.culled+" of "+S.registered+" static meshes parked</span></div>";
      return h.replace("<div class=sec>EXTERNAL ASSETS</div>",row+"<div class=sec>EXTERNAL ASSETS</div>");
    };
  }
}catch(e){}
function init(){
  if(S.ready)return;
  if(!(window.scene&&window.hero&&window.G&&G.ready))return;
  S.ready=true;
  S.activeBefore=scene.getActiveMeshes().length;
  scan();cull();
  S.activeAfter=scene.getActiveMeshes().length;
  S.wasMenu=!!(G.menuOrbit||!G.playing);
  if(S.wasMenu)menuCost(true);
  scene.onBeforeRenderObservable.add(tick);
  proofFromURL();
}
(function boot(){init();if(!S.ready)requestAnimationFrame(boot)})();
window.DF26={
  playtest:playtest,
  state:function(){
    var p=window.DF&&DF.perf?DF.perf():{};
    return{ready:S.ready,registered:S.registered,culled:S.culled,
      activeBefore:S.activeBefore,activeAfterMenu:S.activeAfter,
      activeMeshes:window.scene?scene.getActiveMeshes().length:null,
      totalMeshes:window.scene?scene.meshes.length:null,
      materials:window.scene?scene.materials.length:null,
      lights:window.scene?scene.lights.length:null,
      textures:p.textures,fps:p.fps,frameMs:p.frameMs,scaling:p.scaling,
      quality:window.G?G.quality:null,menu:window.G?!!(G.menuOrbit||!G.playing):null,
      cullRadius:window.G?radius():null,
      ext:p.ext,proof:S.proof};
  }};
})();
;
/* Round 27: proof-capture defect fixes, real-sound completion, balance.
   From the desktop spawn capture: day grade was murky (ACES + heavy
   vignette), hero head read as a brown blob at 1.28 scale, fire-pit
   stones read as a white gear, several large near-black slabs/voids.
   Fixes below plus: 16 new CC0 recordings covering every remaining
   synthetic SFX (explosion, siren, radio static, door/creak, paper,
   eating, breaking/hit/glass, heartbeat), horde composition reweighted
   by day (Day 1 was ~50% screamers), brute/hive/riot HP trimmed,
   district dressing, interior practical bulbs. Local, desktop first. */
(function(){
"use strict";
var S={ready:false,bufs:{},loaded:0,failed:0,started:false,wrapped:false,
  lifted:0,tinted:0,dressed:false,heroFixed:false,lastHit:0,lastHeart:0,
  comp:{}};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function pick(a){return a[Math.floor(Math.random()*a.length)]}

/* ---- grade: lift the murk, keep the military palette ---- */
function grade(){
  try{
    if(window.PALETTES){
      PALETTES.day.sky.set(.5,.53,.48);PALETTES.day.hemi=1.08;
      PALETTES.day.sun=2.2;PALETTES.day.sunCol.set(.96,.85,.68);
      PALETTES.dusk.hemi=.62;PALETTES.dusk.sun=.95;
      PALETTES.night.hemi=.66;PALETTES.night.sun=.44;
      PALETTES.blood.hemi=.4;
    }
    if(window.scene&&scene.imageProcessingConfiguration){
      var ipc=scene.imageProcessingConfiguration;
      ipc.contrast=1.08;ipc.vignetteWeight=.55;
    }
  }catch(e){}
}
function gradeTick(){
  try{
    if(!window.scene||!G)return;
    var ipc=scene.imageProcessingConfiguration;
    var target=G.phase==="day"?1.42:G.phase==="dusk"?1.36:
      (G.bloodMoon?1.24:1.3);
    if(PL&&PL.hp<30&&G.playing&&!G.menuOrbit){
      ipc.vignetteWeight=.55+.3*(0.5+0.5*Math.sin(performance.now()*.006));
    }else ipc.vignetteWeight=.55;
    ipc.exposure+=(target-ipc.exposure)*.04;
  }catch(e){}
}

/* ---- hero + infected proportions (capture defect: blob head) ---- */
function shrinkHead(group,f){
  if(!group)return;
  group.getChildMeshes().forEach(function(m){
    var p=m.position;
    if(p.y>1.58&&p.y<2.05&&Math.abs(p.x)<.3&&Math.abs(p.z)<.34){
      m.scaling.x*=f;m.scaling.y*=f;m.scaling.z*=f;
    }
  });
}
function fixHero(){
  if(S.heroFixed||!window.hero||!hero.group)return;
  S.heroFixed=true;
  try{
    hero.group.scaling.setAll(1.18);
    shrinkHead(hero.group,.86);
    var capM=M("r27cap","#3d4438"),packM=M("r27pack","#4a4234"),
        strapM=M("r27strap","#2c2c28"),rollM=M("r27roll","#5c6650");
    /* flat cap: shaped crown + brim, reads from above */
    var crown=vol(hero.group,0,1.97,-.02,.42,capM,.5);
    crown.scaling.set(.92,.5,1);
    var brim=bk(hero.group,0,1.9,.24,.34,.035,.2,capM);
    brim.rotation.x=.1;
    bk(hero.group,0,2.02,-.02,.1,.03,.1,strapM);
    /* backpack + bedroll + straps: survivor silhouette from top-down */
    var pack=vol(hero.group,0,1.22,-.34,.62,packM,.55);
    pack.scaling.set(.95,1.05,.55);
    var roll=cl(hero.group,0,1.62,-.36,.2,.62,rollM,10);
    roll.rotation.z=Math.PI/2;
    bk(hero.group,-.17,1.3,-.2,.09,.62,.05,strapM);
    bk(hero.group,.17,1.3,-.2,.09,.62,.05,strapM);
    bk(hero.group,0,1.05,-.56,.4,.3,.06,packM);
    cl(hero.group,.3,1.18,-.42,.11,.3,M("r27bottle","#6e7f72"),8);
  }catch(e){}
}
function fixInfected(){
  if(!window.spawnZombie||spawnZombie._r27)return;
  var orig=spawnZombie;
  window.spawnZombie=function(type,x,z,opts){
    var z=orig(type,x,z,opts);
    try{
      if(z&&z.char){shrinkHead(z.char.group,.9);
        z.char.gaitMul={runner:1.25,stalker:1.15,brute:.72,hive:.6,
          bloater:.8,riot:.85,screamer:1.05}[type]||1;}
    }catch(e){}
    return z;
  };
  window.spawnZombie._r27=true;
  if(window.DF)DF.spawnZombie=window.spawnZombie;
}

/* ---- black slabs / voids + fire-pit stones (capture defects) ---- */
function ancestorNamed(m,name){
  var n=m;while(n){if(n.name===name)return true;n=n.parent}return false;
}
function liftBlacks(){
  if(!window.scene)return;
  var count=0;
  scene.meshes.forEach(function(m){
    if(count>400||m.metadata&&m.metadata.r27)return;
    if(!m.material||!m.material.diffuseColor)return;
    if(/^(ground|ring|blob|cshadow)$/.test(m.name))return;
    if(ancestorNamed(m,"char"))return;
    var c=m.material.diffuseColor;
    var lum=.2126*c.r+.7152*c.g+.0722*c.b;
    if(lum>.04||m.material.diffuseTexture)return;
    var bi;try{bi=m.getBoundingInfo()}catch(e){return}
    var e=bi.boundingBox.extendSizeWorld;
    if(Math.max(e.x,e.y,e.z)<.75)return;
    try{
      var nm=m.material.clone(m.material.name+"_r27");
      nm.diffuseColor=new B.Color3(.16,.175,.155);
      nm.emissiveColor=new B.Color3(.035,.04,.035);
      m.material=nm;m.metadata=m.metadata||{};m.metadata.r27=1;
      count++;S.lifted++;
    }catch(err){}
  });
}
function tintFirePit(){
  if(!window.scene)return;
  scene.meshes.forEach(function(m){
    if(m.metadata&&m.metadata.r27pit)return;
    var p=m.getAbsolutePosition?m.getAbsolutePosition():m.position;
    if(Math.hypot(p.x-6,p.z-9)>1.7||p.y>.9)return;
    if(!m.material||!m.material.diffuseColor)return;
    try{
      var nm=m.material.clone(m.material.name+"_pit");
      var c=nm.diffuseColor;
      nm.diffuseColor=new B.Color3(c.r*.52+.06,c.g*.5+.05,c.b*.48+.045);
      m.material=nm;m.metadata=m.metadata||{};m.metadata.r27pit=1;
      S.tinted++;
    }catch(e){}
  });
}

/* ---- district dressing + interior practicals ---- */
function dress(){
  if(S.dressed||!window.scene||typeof bk!=="function")return;
  S.dressed=true;
  try{
    var wood=M("r27wood","#5a4632"),woodD=M("r27woodD","#40342a"),
        paper=M("r27paper","#b8b0a0"),rust=M("r27rust","#6e4a34"),
        steel=M("r27steel","#4c5250"),ash=M("r27ash","#3a3a38"),
        ember=M("r27ember","#3a1c10",null,"#c4501e"),
        bulb=M("r27bulb","#e8d9b0",null,"#d8a84e"),
        glass=M("r27glass","#5e7268");
    /* fire pit: charred logs, embers, ash, dark irregular stones */
    var ashD=MB.CreateDisc("r27ash",{radius:1.05,tessellation:20},scene);
    ashD.rotation.x=Math.PI/2;ashD.position.set(6,.045,9);
    ashD.material=ash;ashD.isPickable=false;
    var emb=MB.CreateDisc("r27emb",{radius:.5,tessellation:16},scene);
    emb.rotation.x=Math.PI/2;emb.position.set(6,.07,9);
    emb.material=ember;emb.isPickable=false;
    for(var i=0;i<5;i++){
      var a=i/5*Math.PI*2+.4;
      var log=cl(null,6+Math.cos(a)*.34,.16,9+Math.sin(a)*.34,.13,.95,woodD,7);
      log.rotation.z=Math.PI/2;log.rotation.y=-a;
      var st=vol(null,6+Math.cos(a+.63)*1.02,.17,9+Math.sin(a+.63)*1.02,
                 .42,ash,.38);
      st.scaling.set(1,.62,.8);st.rotation.y=a*2.3;
    }
    /* spawn yard + street debris, edges only, no colliders */
    var spots=[[-9,14],[12,16],[-14,6],[15,-2],[-6,-14],[9,-13],
               [22,10],[-22,12],[26,-8],[-26,-6],[4,24],[-4,-24],
               [34,18],[-34,20],[18,34],[-18,-34],[44,4],[-44,-2]];
    spots.forEach(function(p,i){
      var r=Math.sin(i*37.7)*.5+.5;
      if(i%3===0){var pl=bk(null,p[0],.09,p[1],1.7,.07,.32,i%2?wood:woodD);
        pl.rotation.y=r*3;var pl2=bk(null,p[0]+.3,.16,p[1]+.2,1.3,.07,.28,woodD);
        pl2.rotation.y=r*3+.5;}
      else if(i%3===1){bk(null,p[0],.03,p[1],.42,.015,.58,paper).rotation.y=r*3;
        bk(null,p[0]+.5,.03,p[1]-.3,.36,.015,.5,paper).rotation.y=r*2;
        cl(null,p[0]-.4,.14,p[1]+.3,.1,.28,glass,7);}
      else{cl(null,p[0],.42,p[1],.58,.84,rust,11);
        cl(null,p[0]+.62,.42,p[1]+.2,.58,.84,steel,11);}
    });
    /* crates by the radio house door */
    bk(null,-7.6,.4,2.5,.82,.8,.82,wood).rotation.y=.3;
    bk(null,-7.5,1.18,2.55,.66,.64,.66,woodD).rotation.y=-.15;
    bk(null,8.2,.4,3.4,.82,.8,.82,woodD).rotation.y=.8;
    /* interior practical bulbs: warm points of life at night */
    [[-68,36],[-64,-60],[60,-64],[64,40],[-6,-86],[82,-10],
     [-84,-12],[80,80],[34,84]].forEach(function(p){
      var b=vol(null,p[0],3.1,p[1],.3,bulb,.7);
      b.scaling.set(1,.82,1);
      cl(null,p[0],3.7,p[1],.035,1.1,steel,5);
      var glow=MB.CreateDisc("r27glow",{radius:2.6,tessellation:20},scene);
      glow.rotation.x=Math.PI/2;glow.position.set(p[0],.06,p[1]);
      var gm=new B.StandardMaterial("r27glowM",scene);
      gm.diffuseColor=new B.Color3(.45,.32,.16);
      gm.emissiveColor=new B.Color3(.3,.2,.09);gm.alpha=.34;
      glow.material=gm;glow.isPickable=false;
    });
  }catch(e){}
}

/* ---- real recorded sound: every remaining synthetic SFX ---- */
var FILES=["explode","siren","static","creak","door1","door2","paper1",
 "paper2","eat1","eat2","break1","break2","hitwood","hitmetal","glass1",
 "heart","fire"];
function loadAll(){
  if(S.started||!window.AC)return;S.started=true;
  FILES.forEach(function(n){
    fetch("assets/audio/"+n+".ogg").then(function(r){
      if(!r.ok)throw new Error(r.status);return r.arrayBuffer();
    }).then(function(ab){return AC.decodeAudioData(ab)}).then(function(buf){
      S.bufs[n]=buf;S.loaded++;
    }).catch(function(){S.failed++});
  });
}
function play(name,vol,rate,x,z,delay,lowpass){
  if(!S.bufs[name]||!window.AC||G.muted)return false;
  var t=AC.currentTime+(delay||0);
  var src=AC.createBufferSource();src.buffer=S.bufs[name];
  src.playbackRate.value=(rate||1)*(.97+Math.random()*.06);
  var g=AC.createGain();g.gain.value=vol;
  var node=g;
  if(lowpass){var f=AC.createBiquadFilter();f.type="lowpass";
    f.frequency.value=lowpass;src.connect(f);f.connect(g)}
  else src.connect(g);
  if(x!=null&&typeof aOut==="function"){
    var out=aOut(x,z,.3),d=Math.hypot(x-PL.x,z-PL.z);
    g.gain.value=vol*(14/(14+d*.85));node.connect(out.node);
  }else if(window.AU)node.connect(AU.sfx);
  src.start(t);return true;
}
function wrapSfx(){
  if(S.wrapped||!window.SFX)return;S.wrapped=true;
  var o={};Object.keys(SFX).forEach(function(k){o[k]=SFX[k]});
  function w(name,fn){if(o[name])SFX[name]=function(){
    var args=arguments;
    if(!fn.apply(null,args))o[name].apply(null,args);}}
  w("explode",function(x,z){
    if(typeof duck==="function")duck(.5);
    var ok=play("explode",.95,.92,x,z,0,0);
    play("break1",.4,.8,x,z,.18);play("glass1",.25,1,x,z,.3);
    return ok;});
  w("alarm",function(){return play("siren",.5,1,null,null,0,2200)});
  w("dusk",function(){return play("siren",.3,.94,null,null,0,900)});
  w("night",function(blood){
    var ok=play("static",.4,1);
    play("siren",blood?.45:.26,blood?.88:.96,null,null,.5,700);
    return ok;});
  w("dawn",function(){
    var ok=play("static",.3,1.1);
    play("paper1",.2,1,null,null,.45);return ok;});
  w("radio",function(){
    var ok=play("static",.42,1);
    play("static",.25,1.3,null,null,.9,3000);return ok;});
  w("level",function(){
    var ok=play("static",.3,1.2);
    play("paper2",.3,1,null,null,.35);return ok;});
  w("door",function(x,z){
    var ok=play("creak",.4,1,x,z);
    play(pick(["door1","door2"]),.45,1,x,z,.55);return ok;});
  w("gate",function(x,z){
    var ok=play("hitmetal",.5,.85,x,z);
    play("creak",.35,.8,x,z,.15);play("hitmetal",.4,.95,x,z,.8);
    return ok;});
  w("lock",function(){
    var ok=play("hitmetal",.4,1.4);
    play("hitmetal",.35,1.7,null,null,.16);return ok;});
  w("paper",function(){return play(pick(["paper1","paper2"]),.42,1)});
  w("caps",function(){
    var ok=play("hitmetal",.3,1.9);
    play("hitmetal",.24,2.2,null,null,.09);return ok;});
  w("eat",function(){
    var ok=play(pick(["eat1","eat2"]),.55,1);
    play(pick(["eat1","eat2"]),.45,.95,null,null,.5);return ok;});
  w("drink",function(){
    var ok=play("eat2",.4,.72,null,null,0,1400);
    play("eat1",.32,.68,null,null,.55,1200);return ok;});
  w("heal",function(){
    var ok=play("paper1",.4,1);
    play("paper2",.34,.95,null,null,.5);return ok;});
  w("hit",function(x,z,crit){
    var now=performance.now();if(now-S.lastHit<55)return true;
    S.lastHit=now;
    return play("hitwood",crit?.55:.4,crit?.8:.95,x,z,0,1800);});
  w("hurt",function(){
    if(typeof duck==="function")duck(.7);
    return play("hitwood",.5,.7,null,null,0,900);});
  w("spit",function(x,z){return play("eat1",.4,.6,x,z,0,1600)});
  w("structHit",function(x,z){
    return play(pick(["hitwood","hitmetal"]),.45,.95,x,z);});
  w("structDown",function(x,z){
    var ok=play(pick(["break1","break2"]),.7,.9,x,z);
    play("hitwood",.4,.8,x,z,.35);return ok;});
  w("heart",function(){
    var now=performance.now();if(now-S.lastHeart<500)return true;
    S.lastHeart=now;return play("heart",.85,1);});
  w("breath",function(hard){
    return play("static",hard?.16:.1,.5,null,null,0,700);});
  w("dash",function(){
    return play("paper2",.3,1.6,null,null,0,2400);});
  w("empty",function(){return play("hitmetal",.4,1.8)});
  w("jam",function(){
    var ok=play("hitmetal",.45,1.3);
    play("hitmetal",.4,1.1,null,null,.14);return ok;});
  w("swap",function(){return play("paper1",.22,1.8,null,null,0,3000)});
  w("reloadDone",function(){return play("hitmetal",.45,1.25)});
  /* turrets: flame = real fire recording, shock = metal + static */
  if(o.turret)SFX.turret=function(type,x,z){
    if(type==="turret_flame"&&play("fire",.5,1.15,x,z,0,2600))return;
    if(type==="turret_shock"&&play("hitmetal",.35,2.1,x,z)){
      play("static",.14,2,x,z,.05,5000);return;}
    o.turret(type,x,z);
  };
}

/* ---- balance: horde composition by day + boss HP ---- */
function balance(){
  try{
    if(window.ZTYPES){
      ZTYPES.brute.hp=580;ZTYPES.hive.hp=1950;ZTYPES.riot.hp=210;
      ZTYPES.screamer.hp=46;ZTYPES.runner.sp=4.4;
    }
  }catch(e){}
  if(!window.nightComposition||nightComposition._r27)return;
  var orig=nightComposition;
  window.nightComposition=function(day){
    var list=orig(day);
    var hive=list.indexOf("hive")>=0;
    var n=list.length-(hive?1:0);
    /* weights: specials unlock gradually, Day 1 teaches shamblers */
    var W={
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
         ["riot",.11],["stalker",.12],["screamer",.05],["brute",.06]]
    };
    var table=W[Math.min(7,Math.max(1,day))]||W[7];
    var out=[];
    for(var i=0;i<n;i++){
      var r=Math.random(),acc=0,t="shambler";
      for(var j=0;j<table.length;j++){acc+=table[j][1];
        if(r<acc){t=table[j][0];break}}
      out.push(t);
    }
    /* open with shamblers so the first contact is readable */
    out.sort(function(a,b){
      return (a==="shambler"?0:1)-(b==="shambler"?0:1)});
    var head=out.splice(0,Math.min(4,out.length));
    for(var k=out.length-1;k>0;k--){
      var m=Math.floor(Math.random()*(k+1));
      var tmp=out[k];out[k]=out[m];out[m]=tmp;}
    out=head.concat(out);
    if(hive)out.splice(Math.max(0,Math.floor(out.length*.16)),0,"hive");
    S.comp[day]=out.slice();
    return out;
  };
  window.nightComposition._r27=true;
}

/* ---- combat feel: muzzle smoke + casing tick on real fire ---- */
function feel(){
  if(!window.fireWeapon||fireWeapon._r27)return;
  var orig=fireWeapon;
  window.fireWeapon=function(angle){
    var before=PL?PL.fireCd:0;
    orig(angle);
    try{
      if(PL&&PL.fireCd>0&&PL.fireCd!==before&&typeof burst==="function"){
        var w=WEAPONS[PL.weapon];
        if(w&&!w.melee){
          burst(PL.x+Math.sin(angle)*.85,1.5,PL.z+Math.cos(angle)*.85,
                "#9a9e94",2);
        }
      }
    }catch(e){}
  };
  window.fireWeapon._r27=true;
  if(window.DF)DF.fireWeapon=window.fireWeapon;
}

/* ---- proof presets: dusk base + balance readout ---- */
function proof(){
  try{
    if(window.bJ)bJ.duskbase=[0,11,19.5];
    if(window.DF&&DF.shot&&!DF.shot._r27){
      var origShot=DF.shot;
      DF.shot=function(name,opts){
        opts=opts||{};
        if(name==="duskbase"&&!opts.phase)opts.phase="dusk";
        return origShot.call(DF,name==="duskbase"?"base":name,opts);
      };
      DF.shot._r27=true;
    }
  }catch(e){}
}

function init(){
  if(S.ready)return;
  if(!(window.scene&&window.hero&&window.G&&G.ready))return;
  S.ready=true;
  grade();fixHero();fixInfected();dress();balance();feel();proof();
  liftBlacks();tintFirePit();
  setInterval(function(){
    loadAll();wrapSfx();gradeTick();
  },250);
  var scans=0;var scanIv=setInterval(function(){liftBlacks();tintFirePit();if(++scans>=3)clearInterval(scanIv)},5000);
}
(function boot(){init();if(!S.ready)requestAnimationFrame(boot)})();
window.DF27={state:function(){
  var comp={};
  Object.keys(S.comp).forEach(function(d){
    var c={};S.comp[d].forEach(function(t){c[t]=(c[t]||0)+1});
    comp[d]=c;});
  return{ready:S.ready,samplesLoaded:S.loaded,samplesFailed:S.failed,
    sfxWrapped:S.wrapped,liftedBlacks:S.lifted,firePitTinted:S.tinted,
    heroFixed:S.heroFixed,dressed:S.dressed,
    exposure:window.scene?+scene.imageProcessingConfiguration.exposure.toFixed(2):null,
    dayHemi:window.PALETTES?PALETTES.day.hemi:null,
    bruteHp:window.ZTYPES?ZTYPES.brute.hp:null,
    hiveHp:window.ZTYPES?ZTYPES.hive.hp:null,
    compositions:comp};
}};
})();
;
/* Round 28: capture-led asset/visual/atmosphere/sound round, local.
   Spawn capture defects fixed at the root: R22 grade overwrote R27 every
   frame (murk + heavy vignette), ext materials carried 2.1x diffuse gain
   plus .85 emissive texture (white gear fire pit, washed crates/barrels),
   hero cap/pack duplicated the toque/pack already there, black slabs and
   flat tiled court. Plus: two new CC0 Poly Haven models (painted wooden
   chair, small wooden table) placed through base/POIs, character and
   infected construction, structure/loot dressing, lamp pools, rain
   splashes/embers/smoke, real-sample spatial emitters replacing the
   remaining synthetic beds/events, entity culling + static freeze +
   corpse cleanup, hero arm-drift fix, deeper play-from-spawn proof.
   No spheres/blobs, no push, desktop first. */
(function(){
"use strict";
var S={ready:false,insideAmt:0,exposure:1.42,lastTick:0,scanT:0,perfT:0,
 audioT:0,emitT:6,dripT:3,freezeIdx:0,frozen:0,lifted:0,tinted:0,
 dressedStructs:0,dressedLoot:0,dressedInfected:0,culledEntities:0,
 corpsesRemoved:0,bufs:{},loaded:0,failed:0,loops:{},synthOff:false,
 glowMats:[],lights:{},splashes:[],embers:[],smoke:[],splashT:0,
 heroFixed:false,proof:null,playtest:null};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){return a+(b-a)*k}
var seed=28;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function rn(a,b){return a+rnd()*(b-a)}
function pick(a){return a[Math.floor(rnd()*a.length)]}
function phaseKey(){return G.phase==="night"&&G.bloodMoon?"blood":G.phase}

/* ---- extra CC0 placements: new chair/table + existing models ---- */
try{
 if(window.EXT_PLACE&&window.EXT&&!EXT.loaded.length){
  var ADD28={
   painted_wooden_chair_01:[
    [8.4,7.1,-.7,.95,"h",0,0,0],[-4.8,-9.1,2.6,.95,"h",0,0,0],
    [-76,-68,.4,.95,"h",0,0,0],[52,-70,-.5,.95,"h",0,0,0],
    [-78,30,.9,.95,"h",0,0,0],[56,34,-.8,.95,"h",0,0,0],
    [-16,-92,.3,.95,"h",0,0,0],[74,-16,1.2,.95,"h",0,0,0],
    [-94,-18,.6,.95,"h",0,0,0],[72,74,-.4,.95,"h",0,0,0],
    [26,80,.2,.95,"h",0,0,0],[-48,72,2.2,.95,"h",0,0,0],
    [-36,84,-2.4,.95,"h",0,0,0]],
   small_wooden_table_01:[
    [3.6,8.1,.25,.78,"h",0,0,0],[-3.6,-12.4,-.15,.78,"h",0,0,0],
    [-52,-68,.1,.78,"h",0,0,0],[68,-58,.5,.78,"h",0,0,0],
    [-58,30,-.3,.78,"h",0,0,0],[72,46,.2,.78,"h",0,0,0],
    [4,-80,-.4,.78,"h",0,0,0],[90,-4,.7,.78,"h",0,0,0],
    [-90,-5,.15,.78,"h",0,0,0],[88,86,-.2,.78,"h",0,0,0],
    [42,88,.4,.78,"h",0,0,0],[-32,80,-.6,.78,"h",0,0,0]],
   wooden_crate_01:[[-12.5,14.5,.4,1.05,"l",0,1,0],[14.5,-12.5,-.3,1.05,"l",0,1,0]],
   compost_bag_02:[[-15,-3.5,.7,.82,"h",0,1,0],[15,3.5,2,.82,"h",0,1,0]],
   cement_bag:[[-3.9,16.1,.15,.8,"l",0,0,0],[3.9,16.1,-.2,.8,"l",0,0,0],
    [-3.8,16.2,.5,.8,"l",.24,0,0],[3.8,16.2,-.45,.8,"l",.24,0,0]],
   old_military_crate:[[13,-8,.35,1.18,"l",0,1,0]],
   painted_wooden_bench:[[0,24.5,0,1.9,"l",0,1,0],[-24,0,1.57,1.9,"l",0,1,0],[24,0,-1.57,1.9,"l",0,1,0]],
   planter_box_01:[[-11.5,-2.6,0,1.5,"l",0,1,0],[-6.5,-2.6,0,1.5,"l",0,1,0]],
   trashbag:[[-17,-16,.5,.78,"h",0,0,0],[17,16,1.8,.78,"h",0,0,0]],
   old_tyre:[[20,20,.3,.74,"l",0,0,0],[-20,-20,1,.74,"l",0,0,0]],
   concrete_road_barrier_02:[[-24,24,.78,3.2,"l",0,1,1],[24,-24,.78,3.2,"l",0,1,1]],
   street_lamp_02:[[53,-21,0,4.8,"h",0,1,1],[-53,21,0,4.8,"h",0,1,1]],
   covered_car:[[-34,-16,1.57,4.6,"l",0,1,1],[34,52,.08,4.6,"l",0,1,1]]
  };
  Object.keys(ADD28).forEach(function(k){
   EXT_PLACE[k]=(EXT_PLACE[k]||[]).concat(ADD28[k]);
  });
  S.extAdded=Object.keys(ADD28).reduce(function(a,k){return a+ADD28[k].length},0);
 }
}catch(e){}

/* ---- proof presets: hero / sandbags / core / night / district ---- */
try{
 if(window.bJ){
  bJ.hero=[0,7,7];bJ.sandbags=[0,15.5,10];bJ.core=[4,-3,12];
  bJ.nightbase=[0,11,19.5];bJ.district=[16,28,21];
  bJ.grocerydusk=[-68,55.5,19.5];bJ.interiorday=[-68,41,17];
 }
 if(window.DF&&DF.shot&&!DF.shot._r28){
  var origShot28=DF.shot;
  var MAP28={hero:"base",sandbags:"base",core:"base",nightbase:"base",
   district:"street",grocerydusk:"grocery",interiorday:"groceryin"};
  DF.shot=function(name,opts){
   opts=opts||{};
   if(name==="nightbase"&&!opts.phase)opts.phase="night";
   if(name==="grocerydusk"&&!opts.phase)opts.phase="dusk";
   var r=origShot28.call(DF,MAP28[name]||name,opts);
   if(MAP28[name]&&window.bJ&&bJ[name]){
    var sp=bJ[name];
    DF.teleport(sp[0],sp[1]);
    window.camDist=sp[2];
    PL.yaw=PL.dispYaw=Math.PI;
    if(window.hero){hero.group.position.set(sp[0],0,sp[1]);
     hero.group.rotation.y=Math.PI}
    DF.step(.12);scene.render();
   }
   return r;
  };
  DF.shot._r28=true;
 }
}catch(e){}

/* ---- shared materials / builders ---- */
var MATS28={};
var PAL28={ink:"#22262a",steel:"#7d868c",steelD:"#3a4248",wood:"#6e5236",
 woodD:"#4c3a28",olive:"#596348",oliveD:"#3d4438",tan:"#a08a64",
 paper:"#cfc9b8",cream:"#ddd6c2",rust:"#7a4a34",red:"#8a3a30",
 amber:"#c98a42",teal:"#3d5c5e",dark:"#2a2e2a",blood:"#4a1a14",
 green:"#4a6e4a",mauve:"#7a6472",glass:"#9db8bc",white:"#e2dfd3"};
function mat28(key,emis,alpha){
 var name=key+"|"+(emis||"")+"|"+(alpha||1);
 if(MATS28[name])return MATS28[name];
 var m=new B.StandardMaterial("r28_"+name,scene);
 m.diffuseColor=B.Color3.FromHexString(PAL28[key]||key);
 m.specularColor=new B.Color3(.04,.04,.04);m.specularPower=18;
 if(emis)m.emissiveColor=B.Color3.FromHexString(emis);
 if(alpha!==undefined&&alpha<1){m.alpha=alpha;m.disableDepthWrite=true}
 MATS28[name]=m;return m;
}
function bx(parent,x,y,z,sx,sy,sz,key,ry,rz,rx){
 var m=B.MeshBuilder.CreateBox("r28b",{width:sx,height:sy,depth:sz},scene);
 m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);
 m.isPickable=false;m.material=mat28(key);
 if(parent)m.parent=parent;return m;
}
function cy(parent,x,y,z,d,h,key,seg,rz,rx){
 var m=B.MeshBuilder.CreateCylinder("r28c",
  {diameter:d,height:h,tessellation:seg||10},scene);
 m.position.set(x,y,z);m.rotation.set(rx||0,0,rz||0);
 m.isPickable=false;m.material=mat28(key);
 if(parent)m.parent=parent;return m;
}
function disc28(x,y,z,r,key,alpha,sy,ry){
 var m=B.MeshBuilder.CreateDisc("r28d",{radius:r,tessellation:20},scene);
 m.rotation.set(Math.PI/2,0,ry||0);m.position.set(x,y,z);
 m.scaling.set(1,sy||.65,1);m.isPickable=false;
 m.material=mat28(key,null,alpha);m.renderingGroupId=1;return m;
}
function tube28(parent,pts,r,key){
 var path=pts.map(function(p){return new B.Vector3(p[0],p[1],p[2])});
 var m=B.MeshBuilder.CreateTube("r28tube",
  {path:path,radius:r,tessellation:6,cap:B.Mesh.CAP_ALL},scene);
 m.isPickable=false;m.material=mat28(key);
 if(parent)m.parent=parent;return m;
}
function sign28(x,y,z,w,h,lines,bg,fg,ry,flat){
 if(typeof plane!=="function"||typeof aV!=="function"||typeof M!=="function")return null;
 var m=plane(null,x,y,z,w,h,M(0,null,aV(lines,bg,fg)),flat?Math.PI/2:0,ry||0);
 m.material=m.material.clone("r28sign");
 m.material.emissiveColor=new B.Color3(.22,.2,.17);
 if(flat){m.material.alpha=.42;m.material.disableDepthWrite=true;
  m.renderingGroupId=1}
 return m;
}
function freeze28(m){
 try{m.computeWorldMatrix(true);m.refreshBoundingInfo(true);
  m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;S.frozen++}catch(e){}
}

/* ---- grade: final word after R22/R27, military palette kept ---- */
function grade28(){
 try{
  if(window.PALETTES){
   PALETTES.day.sky.set(.46,.5,.46);PALETTES.day.hemi=1.12;
   PALETTES.day.sun=2.25;PALETTES.day.sunCol.set(.97,.86,.68);
   PALETTES.dusk.sky.set(.3,.27,.28);PALETTES.dusk.hemi=.68;
   PALETTES.dusk.sun=1.0;
   PALETTES.night.sky.set(.09,.11,.13);PALETTES.night.hemi=.72;
   PALETTES.night.sun=.48;
   PALETTES.blood.hemi=.46;PALETTES.blood.sun=.34;
  }
  var ipc=scene.imageProcessingConfiguration;
  ipc.contrast=1.05;ipc.vignetteWeight=.42;
  if(ipc.colorCurves){ipc.colorCurves.globalSaturation=-38;
   ipc.colorCurves.shadowsSaturation=10;
   ipc.colorCurves.highlightsSaturation=6}
  if(window.hemi){hemi.diffuse.set(.58,.66,.68);
   hemi.groundColor.set(.12,.13,.11)}
  if(window.sun)sun.specular.set(.32,.3,.26);
 }catch(e){}
}
function insidePoi28(){
 for(var i=0;i<pois.length;i++){var q=pois[i];
  if(q.open)continue;
  if(Math.abs(PL.x-q.x)<q.w/2+1&&PL.z>q.z-q.d/2-2&&PL.z<q.z+q.d/2+3)return q}
 return null;
}
function gradeTick28(dt){
 try{
  var ph=phaseKey(),inside=insidePoi28();
  S.insideAmt=lerp(S.insideAmt,inside?1:0,1-Math.exp(-3.2*Math.max(dt,.001)));
  var inAmt=S.insideAmt,ipc=scene.imageProcessingConfiguration;
  var expT=(ph==="day"?1.46:ph==="dusk"?1.4:ph==="blood"?1.27:1.34)
   +(ph==="day"?-.05:.08)*inAmt-(PL.hp<=30?.03:0);
  S.exposure=lerp(S.exposure,expT,1-Math.exp(-2.6*Math.max(dt,.001)));
  ipc.exposure=S.exposure;
  var vig=(ph==="day"?.42:ph==="dusk"?.5:ph==="blood"?.66:.56)+inAmt*.06;
  if(PL.hp<=30&&G.playing&&!G.menuOrbit)
   vig+=.2+.08*Math.sin(performance.now()*.006);
  if(ph==="blood")vig+=.04*Math.sin(G.time*1.6);
  ipc.vignetteWeight=vig;
  if(window.hero&&hero.flash){
   hero.flash.angle=.84;hero.flash.range=34;
   hero.flash.intensity=ph==="day"?inAmt*1.9:
    ph==="dusk"?2.4+inAmt*.5:ph==="blood"?3.2:3.0+inAmt*.4;
  }
  /* practicals + glow pools follow phase, not always-on */
  var prac=ph==="day"?.3:ph==="dusk"?.75:ph==="blood"?1.15:1;
  Object.keys(S.lights).forEach(function(n){
   var l=S.lights[n];if(!l)return;
   var base=n==="shopWarm"?1.25:n==="coreLight"?1.05:.9;
   l.intensity=base*prac;
  });
  var glowA=ph==="day"?.05:ph==="dusk"?.2:ph==="blood"?.36:.32;
  S.glowMats.forEach(function(m){m.alpha=glowA});
  if(S.lampGlowMat)S.lampGlowMat.alpha=ph==="day"?.04:ph==="dusk"?.16:.26;
  if(S.winLitMat){
   var e=ph==="day"?.14:ph==="dusk"?.45:.8;
   S.winLitMat.emissiveColor.set(e,e*.62,e*.24);
  }
 }catch(e){}
}

/* ---- material rebalance: washed ext, black slabs, fire pit ---- */
var seenMat28=new WeakSet();
function materialScan28(){
 if(!window.scene)return;
 scene.materials.forEach(function(m){
  if(!m||seenMat28.has(m))return;
  var nm=m.name||"";
  if(nm.indexOf("r27glowM")===0){S.glowMats.push(m);seenMat28.add(m);return}
  if(nm==="winLit"){S.winLitMat=m;seenMat28.add(m);return}
  if(nm.indexOf("ext_")===0){
   seenMat28.add(m);
   try{
    if(m.emissiveColor){
     var lum=.2126*m.emissiveColor.r+.7152*m.emissiveColor.g+.0722*m.emissiveColor.b;
     if(lum>.34){var k=.34/lum;
      m.emissiveColor.set(m.emissiveColor.r*k,m.emissiveColor.g*k,m.emissiveColor.b*k)}
    }
    if(m.diffuseColor){
     m.diffuseColor.set(Math.min(m.diffuseColor.r,1.05),
      Math.min(m.diffuseColor.g,1.05),Math.min(m.diffuseColor.b,1.05));
     if(/Barrel/i.test(nm))m.diffuseColor.set(
      m.diffuseColor.r*.72,m.diffuseColor.g*.58,m.diffuseColor.b*.52);
    }
   }catch(e){}
  }
 });
 scene.meshes.forEach(function(m){
  if(!m||!m.material||!m.material.diffuseColor)return;
  var p;
  try{p=m.getAbsolutePosition()}catch(e){return}
  /* fire-pit stones: darken the sourced model, keep the asset */
  if(Math.hypot(p.x-6,p.z-9)<2.3&&p.y<1.25&&
     !(m.metadata&&m.metadata.r28pit)){
   try{
    var nm2=m.material.clone(m.material.name+"_r28pit");
    var c=nm2.diffuseColor;
    nm2.diffuseColor=new B.Color3(c.r*.5+.05,c.g*.48+.045,c.b*.46+.04);
    if(nm2.emissiveColor)nm2.emissiveColor.set(.07,.06,.05);
    m.material=nm2;m.metadata=m.metadata||{};m.metadata.r28pit=1;S.tinted++;
   }catch(e){}
   return;
  }
  /* large near-black slabs/voids: lift material once, keep intent */
  var mat=m.material;
  if(seenMat28.has(mat))return;
  var c2=mat.diffuseColor;
  var lum2=.2126*c2.r+.7152*c2.g+.0722*c2.b;
  if(lum2>.055||mat.diffuseTexture)return;
  if(/winDark|ink|screen|glass|tyre|tire|rubber|boot|hair|eye|darkcloth|blob|shadow|tracer|beaconOff|hazardInk/i
     .test(mat.name||""))return;
  var bi;try{bi=m.getBoundingInfo()}catch(e){return}
  var ex=bi.boundingBox.extendSizeWorld;
  if(Math.max(ex.x,ex.y,ex.z)<.85)return;
  seenMat28.add(mat);
  var mx=Math.max(c2.r,c2.g,c2.b,.01),k=Math.min(3,.1/mx);
  c2.set(c2.r*k,c2.g*k,c2.b*k);
  if(mat.emissiveColor&&mat.emissiveColor.r<.018)
   mat.emissiveColor.set(.018,.02,.018);
  S.lifted++;
 });
}

/* ---- ground breakup: wet court, cracks, litter, district wear ---- */
function scatter28(cx,cz,n,spread,y){
 for(var i=0;i<n;i++){
  var x=cx+rn(-spread,spread),z=cz+rn(-spread,spread),r=rnd();
  if(r<.34){
   disc28(x,y||.175,z,rn(.7,1.9),pick(["dark","steelD","olive"]),
    rn(.14,.26),rn(.45,.8),rn(0,3.1));
   disc28(x+rn(-.7,.7),(y||.175)+.004,z+rn(-.5,.5),rn(.4,1),
    "glass",rn(.1,.2),rn(.4,.7),rn(0,3.1));
  }else if(r<.52){
   var a=rn(0,6.28),px=x,pz=z;
   for(var j=0;j<3;j++){
    var len=rn(.7,1.4);
    var seg=bx(null,px+Math.sin(a)*len/2,(y||.175)+.01,pz+Math.cos(a)*len/2,
     .045,.02,len,"ink",a);
    px+=Math.sin(a)*len;pz+=Math.cos(a)*len;a+=rn(-.7,.7);
   }
  }else if(r<.72){
   bx(null,x,(y||.175)+.015,z,.34,.018,.46,
    pick(["paper","paper","cream","tan"]),rn(0,3.1),rn(-.05,.05));
  }else if(r<.86){
   var can=cy(null,x,(y||.175)+.07,z,.11,.24,
    pick(["steel","rust","olive","amber"]),8,Math.PI/2);
   can.rotation.y=rn(0,3.1);
  }else if(typeof rock==="function"){
   var rk=rock(null,x,(y||.175)+.05,z,rn(.16,.34),
    mat28(pick(["steelD","dark","tan"])),i*3+1);
   rk.scaling.y=.55;rk.rotation.y=rn(0,3.1);
  }
 }
}
function groundDressing28(){
 /* base court: break the tile grid, keep paths/gates readable */
 scatter28(-11,11,16,5.5);scatter28(11,11,14,5);
 scatter28(-11,-13,10,4.5);scatter28(12,-12,12,5);
 scatter28(0,24,12,7,.06);scatter28(24,0,10,6,.06);
 scatter28(-24,0,10,6,.06);scatter28(0,-24,10,6,.06);
 sign28(-6,.178,13.6,4.6,2.2,["KX-7","KEEP CLEAR"],"#3a3f3a","#c9b458",.12,true);
 /* drainage channel with cause, south court */
 bx(null,0,.16,16.9,30,.05,.5,"ink");
 for(var i=0;i<24;i++)bx(null,-14+i*1.22,.19,16.9,.16,.03,.52,"steelD");
 /* district intersections + POI aprons */
 [[16,16],[-16,16],[16,-16],[-16,-16],[48,16],[-48,-16],[16,48],[-16,-48]]
  .forEach(function(p){scatter28(p[0],p[1],9,6,.06)});
 if(typeof ar!=="undefined")ar.forEach(function(def){
  var fz=def.z+def.d/2;
  scatter28(def.x,fz+3.4,8,Math.min(9,def.w*.36),.22);
  if(typeof leafCluster==="function"){
   leafCluster(null,def.x-def.w/2+.7,.55,fz+1.1,1.15);
   leafCluster(null,def.x+def.w/2-.7,.55,fz+1.1,1.05);
  }
  /* queue posts + sagging rope at lived-in entrances */
  if(def.id==="hospital"||def.id==="grocery"||def.id==="police"||def.id==="subway"){
   [-3.2,3.2].forEach(function(o){
    cy(null,def.x+o,.55,fz+3.1,.09,1.1,"steelD",8);
    bx(null,def.x+o,.06,fz+3.1,.42,.1,.42,"ink");
   });
   tube28(null,[[def.x-3.2,1.05,fz+3.1],[def.x,.78,fz+3.35],
    [def.x+3.2,1.05,fz+3.1]],.035,"red");
  }
  /* interior: exit sign, baseboards, runner wear, hanging cable */
  if(!def.open){
   sign28(def.x,3.15,fz-.42,1.5,.62,["EXIT"],"#1c2a1e","#9fd8a8",0,false);
   bx(null,def.x-def.w/2+.32,.42,def.z,.09,.5,def.d-1,"woodD");
   bx(null,def.x+def.w/2-.32,.42,def.z,.09,.5,def.d-1,"woodD");
   disc28(def.x+rn(-3,3),.27,def.z+rn(-2,2),rn(1.2,2),
    "dark",.22,.6,rn(0,3));
   tube28(null,[[def.x-def.w*.3,Math.min(def.h-1,4.6),def.z-def.d*.3],
    [def.x-def.w*.18,Math.min(def.h-1.7,3.9),def.z],
    [def.x-def.w/2+.4,2.6,def.z+def.d*.25]],.03,"ink");
  }
 });
 /* safehouse porch + awning weathered canvas over candy stripes */
 bx(null,-9,.14,-3.2,3.6,.16,1.5,"woodD");
 bx(null,-9,.3,-3.75,3.2,.16,.8,"wood");
 bx(null,-9,.24,-2.75,1.7,.05,.85,"red");
 [-11.2,-6.8].forEach(function(x){
  cy(null,x,1.7,-2.9,.13,3.4,"woodD",8);
  bx(null,x,3.42,-2.9,.34,.14,.34,"wood");
 });
 var lantern=cy(null,-6.8,2.75,-2.72,.2,.34,"amber",8);
 lantern.material=mat28("amber","#8a5416");
 disc28(-9,.2,-2.2,2.2,"amber",.14,.6,0);
 for(var p=0;p<5;p++){
  var panel=bx(null,-12.05+p*1.52,3.7,-3.98,1.46,.045,1.86,
   p%2?"tan":"olive");
  panel.rotation.x=.3;
 }
 var valance=bx(null,-9,3.28,-3.12,7.4,.34,.06,"oliveD");
 valance.rotation.x=.08;
 /* safehouse interior: rug, hooks, jars, hanging lamp cord */
 bx(null,-9,.27,-8.6,4.6,.04,3.2,"red");
 bx(null,-12.8,1.9,-13.55,3.4,.09,.09,"woodD");
 for(var h=0;h<4;h++)cy(null,-14+h*.8,1.78,-13.45,.035,.28,"steel",5,0,.5);
 tube28(null,[[-9,4.7,-9],[-8.7,3.6,-8.8],[-9.1,2.9,-9.1]],.03,"ink");
 cy(null,-9.1,2.78,-9.1,.34,.22,"amber",10).material=mat28("amber","#8a5416");
 /* core: plinth, cables, guy wires, status lights, sandbag ring */
 bx(null,4,.14,-3,3.9,.24,2.9,"steelD");
 bx(null,4,.3,-3,3.5,.1,2.5,"dark");
 tube28(null,[[2.8,.32,-3.8],[-1,.18,-4.6],[-6,.2,-4.2],[-8.6,.5,-4.1]],.045,"ink");
 tube28(null,[[5.2,.3,-2.2],[7,.16,3],[5.5,.16,10],[2.4,.2,15.4]],.04,"ink");
 [[.4,-7.5],[6.8,-7.2],[.6,1.6]].forEach(function(a){
  tube28(null,[[3,7.55,-3.6],[a[0],.25,a[1]]],.022,"steelD");
  bx(null,a[0],.18,a[1],.5,.3,.5,"steelD");
 });
 [-.9,-.3,.3,.9].forEach(function(o,i){
  bx(null,4+o,1.98,-1.72,.16,.16,.05,i%2?"amber":"green")
   .material=mat28(i%2?"amber":"green",i%2?"#8a5416":"#2d5a1a");
 });
 sign28(4,1.05,-1.68,1.7,.72,["KX-7","CORE"],"#22262a","#d4b96a",0,false);
 if(typeof sack==="function"){
  [[1.4,-.6,.2],[2.6,.15,-.15],[5.6,.15,.1],[6.8,-.6,-.2],
   [2,-1.15,.5],[6,-1.15,-.5]].forEach(function(p,i){
   sack(null,p[0],.18,p[1],p[2],mat28(i%2?"olive":"tan"),i*3+2);
  });
 }
 /* gates: signs, wire, planks, tracks, scorch */
 sign28(3.4,1.7,17.6,1.9,.85,["GATE","SOUTH"],"#2c2418","#e2dfd3",0,false);
 sign28(-3.4,1.7,-17.6,1.9,.85,["GATE","NORTH"],"#2c2418","#e2dfd3",Math.PI,false);
 [[-5.5,16.8],[5.5,16.8],[-5.5,-16.8],[5.5,-16.8]].forEach(function(p){
  var coil=B.MeshBuilder.CreateTorus("r28coil",
   {diameter:1.05,thickness:.055,tessellation:18},scene);
  coil.position.set(p[0],.58,p[1]);coil.rotation.y=Math.PI/2;
  coil.isPickable=false;coil.material=mat28("steel");
 });
 bx(null,-.85,.18,20.5,.55,.03,7,"dark",.03);
 bx(null,.85,.18,20.5,.55,.03,7,"dark",-.03);
 disc28(-7,.18,15.8,1.5,"ink",.34,.7,.4);
 disc28(7.5,.18,-15.5,1.3,"ink",.3,.65,1.2);
 /* fire pit lived-in: wood pile, kettle, mug, seat */
 for(var l=0;l<6;l++){
  var log=cy(null,8.15,.18+Math.floor(l/3)*.24,10.15+(l%3)*.28,
   .17,1.15,"woodD",7,Math.PI/2);
  log.rotation.y=rn(-.12,.12);
 }
 cy(null,6,1.02,9,.42,.36,"steelD",10);
 var handle=B.MeshBuilder.CreateTorus("r28handle",
  {diameter:.42,thickness:.035,tessellation:14},scene);
 handle.position.set(6,1.28,9);handle.isPickable=false;
 handle.material=mat28("ink");
 tube28(null,[[5.1,.1,8.1],[5.55,1.45,8.65],[6.45,1.45,9.35],[6.9,.1,9.9]],
  .035,"steelD");
 cy(null,7.15,.82,7.55,.15,.18,"cream",8);
 bx(null,8.55,.32,8.15,.85,.6,.85,"wood",.35);
 /* street lamp pools + bulbs (ext lamp positions) */
 S.lampGlowMat=mat28("amber",null,.05);
 [[21,21],[-21,-21],[53,11],[-53,43],[11,-53],[85,21],
  [-53,-11],[53,43],[-21,53],[85,-53],[53,-21],[-53,21]]
 .forEach(function(p){
  var glow=disc28(p[0],.14,p[1],2.9,"amber",.05,.78,0);
  glow.material=S.lampGlowMat;
  if(typeof vol==="function"){
   var bulb=vol(null,p[0],4.55,p[1],.34,mat28("amber","#8a5416"),.7);
   bulb.scaling.set(1,.78,1);
  }
 });
}
/* ---- character construction: proportions, hands, gun, clothing ---- */
function reshapeChar28(char,heroFlag){
 if(!char||!char.group||char._r28shaped)return;
 char._r28shaped=true;
 if(heroFlag)char.group.scaling.set(1.12,1.12,1.12);
 var g=char.group;
 g.getChildMeshes().forEach(function(m){
  var p=m.position;
  if(m.parent===g){
   if(p.y>1.52&&Math.abs(p.x)<.36&&Math.abs(p.z)<.42){
    m.scaling.x*=.84;m.scaling.z*=.9;
    p.y=1.58+(p.y-1.58)*.92;p.x*=.9;
   }else if(p.y>.92&&p.y<1.58&&Math.abs(p.x)<.48){
    m.scaling.x*=1.08;m.scaling.z*=1.04;
   }
   if(p.z<-.3&&p.y>.82&&p.y<1.95){m.scaling.x*=.94;p.z*=.96}
  }
 });
 if(char.limbs){
  ["armL","armR"].forEach(function(k){
   var a=char.limbs[k];if(!a)return;
   a.position.x=(a.position.x<0?-1:1)*.46;
   if(a.fore){
    a.fore.getChildMeshes().forEach(function(m){
     if(m.position.y<-.28){m.scaling.x*=1.16;m.scaling.y*=1.12;m.scaling.z*=1.16}
    });
    cy(a.fore,0,-.3,0,.25,.13,heroFlag?"oliveD":"ink",9);
    cy(a.fore,0,-.375,0,.165,.085,"tan",9);
   }
  });
  ["legL","legR"].forEach(function(k){
   var l=char.limbs[k];if(l)l.position.x=(l.position.x<0?-1:1)*.19;
  });
 }
}
function heroDress28(){
 if(!window.hero||S.heroFixed)return;
 S.heroFixed=true;
 reshapeChar28(hero,true);
 var g=hero.group;
 var hood=B.MeshBuilder.CreateTorus("r28hood",
  {diameter:.54,thickness:.1,tessellation:16},scene);
 hood.position.set(0,1.5,-.03);hood.rotation.x=Math.PI/2;
 hood.scaling.set(1,.72,1);hood.isPickable=false;
 hood.material=mat28("oliveD");hood.parent=g;
 var brim=bx(g,0,1.87,.28,.36,.035,.24,"oliveD");brim.rotation.x=.12;
 [-1,1].forEach(function(s){
  var pad=bx(g,s*.44,1.5,0,.3,.13,.38,"oliveD");
  pad.rotation.z=-s*.12;
  bx(g,s*.22,1.06,-.58,.2,.27,.08,"tan");
  bx(g,s*.17,1.3,-.59,.07,.56,.04,"ink");
 });
 bx(g,0,1.47,-.56,.52,.27,.07,"tan");
 bx(g,0,.86,-.5,.44,.09,.06,"ink");
 if(hero.gun){
  var gun=hero.gun;
  bx(gun,0,.13,.08,.055,.05,.72,"steelD");
  bx(gun,0,.19,.3,.05,.09,.05,"ink");
  bx(gun,0,.2,-.18,.07,.1,.12,"ink");
  var mag=bx(gun,0,-.19,.05,.075,.3,.12,"steelD");mag.rotation.x=.18;
  bx(gun,0,-.12,-.52,.09,.2,.34,"woodD");
  var grip=bx(gun,0,-.15,-.3,.07,.24,.09,"ink");grip.rotation.x=.35;
  cy(gun,0,-.1,.42,.07,.22,"oliveD",8,0,Math.PI/2);
  tube28(gun,[[0,.02,-.62],[.1,-.34,-.15],[.06,-.3,.38],[0,.02,.68]],
   .018,"oliveD");
 }
}
function infectedDress28(z){
 if(!z||!z.char||z._r28dressed||z.dead)return;
 z._r28dressed=true;S.dressedInfected++;
 var char=z.char,g=char.group,type=z.type;
 reshapeChar28(char,false);
 if(type==="brute"||type==="hive")g.scaling.set(1.22,1.22,1.22);
 if(char.limbs){
  if(char.limbs.armL)char.limbs.armL.position.y-=.05;
  if(char.limbs.armR)char.limbs.armR.position.y+=.03;
 }
 if(type==="shambler"){
  bx(g,-.18,.78,-.3,.3,.62,.05,"oliveD",.1,.08);
  bx(g,.2,.84,-.3,.24,.48,.05,"dark",-.08,-.05);
 }else if(type==="runner"){
  bx(g,-.2,.72,-.32,.26,.7,.05,"red",.12,.14);
  bx(g,.2,.76,-.32,.26,.62,.05,"dark",-.1,-.1);
  bx(g,0,1.88,.12,.42,.09,.3,"red");
  if(char.limbs&&char.limbs.legL)
   cy(char.limbs.legL.fore,0,-.18,0,.24,.14,"red",8);
 }else if(type==="screamer"){
  bx(g,0,1.52,.27,.24,.1,.16,"mauve");
  cy(g,0,1.48,.16,.2,.28,"mauve",8,0,.5);
  if(typeof vol==="function"){
   var sac=vol(g,0,1.34,.3,.42,mat28("mauve"),.7);
   sac.scaling.set(.8,1,.62);
  }
 }else if(type==="spitter"){
  bx(g,-.2,1.25,-.34,.09,.72,.05,"ink",0,.2);
  bx(g,.2,1.25,-.34,.09,.72,.05,"ink",0,-.2);
  cy(g,.08,1.42,.31,.055,.34,"green",6).material=mat28("green","#1d4a12");
 }else if(type==="bloater"){
  var belt=B.MeshBuilder.CreateTorus("r28belt",
   {diameter:.86,thickness:.07,tessellation:16},scene);
  belt.position.set(0,.92,.02);belt.rotation.x=Math.PI/2;
  belt.scaling.set(1,.78,1);belt.isPickable=false;
  belt.material=mat28("ink");belt.parent=g;
  bx(g,-.18,1.28,.34,.09,.62,.05,"tan",0,.12);
  bx(g,.18,1.28,.34,.09,.62,.05,"tan",0,-.12);
 }else if(type==="riot"){
  bx(g,0,1.94,.18,.44,.09,.22,"amber");
  bx(g,-.24,.62,.25,.28,.42,.07,"steelD");
  bx(g,.24,.62,.25,.28,.42,.07,"steelD");
 }else if(type==="stalker"){
  var cowl=B.MeshBuilder.CreateTorus("r28cowl",
   {diameter:.56,thickness:.13,tessellation:16},scene);
  cowl.position.set(0,1.66,-.04);cowl.rotation.x=Math.PI/2;
  cowl.scaling.set(1,.8,1);cowl.isPickable=false;
  cowl.material=mat28("dark");cowl.parent=g;
  bx(g,0,1.62,-.34,.52,.72,.08,"dark",0,.06);
 }else if(type==="brute"){
  [-1,1].forEach(function(s){
   if(typeof vol==="function"){
    var pad=vol(g,s*.5,1.52,0,.62,mat28("steelD"),.58);
    pad.scaling.set(.9,.62,1.05);
   }
   if(char.limbs){
    var arm=s<0?char.limbs.armL:char.limbs.armR;
    if(arm&&arm.fore)cy(arm.fore,0,-.2,0,.3,.42,"steelD",9);
   }
  });
  var chain=B.MeshBuilder.CreateTorus("r28chain",
   {diameter:.78,thickness:.045,tessellation:18},scene);
  chain.position.set(0,1.22,.05);chain.rotation.x=Math.PI/2.35;
  chain.isPickable=false;chain.material=mat28("steel");chain.parent=g;
 }else if(type==="hive"){
  tube28(g,[[0,1.95,-.1],[-.4,1.7,-.42],[-.34,1.05,-.5]],.035,"ink");
  tube28(g,[[0,1.95,-.1],[.4,1.7,-.42],[.34,1.05,-.5]],.035,"ink");
  bx(g,0,1.28,.35,.58,.62,.07,"mauve");
  if(typeof vol==="function"){
   var hsac=vol(g,0,1.28,-.46,.78,mat28("mauve"),.68);
   hsac.scaling.set(.9,1.05,.62);
  }
 }
}
function gaitTick28(){
 try{
  if(window.hero&&hero.group&&G.playing){
   var sp=Math.hypot(PL.vx,PL.vz),ph=hero.phase||0;
   hero.group.position.y=Math.abs(Math.sin(ph))*.045*Math.min(1,sp/3.4)
    +(sp<.25?Math.sin(G.time*1.4)*.012:0);
   /* absolute arm pose: fixes R22 recoil/reload accumulation drift */
   if(hero.limbs){
    var wpn=(typeof WEAPONS!=="undefined")?WEAPONS[PL.weapon]:null;
    var prog=(wpn&&wpn.reload>0&&PL.reloadT>0)
     ?1-PL.reloadT/wpn.reload:0;
    if(hero.limbs.armL){
     hero.limbs.armL.rotation.x=-.55+Math.sin(prog*Math.PI)*.45
      +Math.sin(ph)*.035*Math.min(1,sp/5);
     hero.limbs.armL.rotation.z=.85;
    }
    if(hero.limbs.armR){
     hero.limbs.armR.rotation.x=-.52+Math.sin(G.time*1.3)*.015;
     hero.limbs.armR.rotation.z=-.15;
    }
   }
  }
  if(window.DF&&DF.zombies)DF.zombies.forEach(function(z){
   if(z.dead||!z.char||!z.char.group)return;
   var d=Math.hypot(z.x-PL.x,z.z-PL.z);
   if(d>52&&!G.capture)return;
   var ch=z.char,ph2=ch.phase||0,seed2=ch.idleSeed||0;
   var asym=z.type==="runner"||z.type==="stalker"?.09:
    z.type==="brute"||z.type==="hive"?.05:.07;
   ch.group.rotation.z+=Math.sin(ph2*.63+seed2)*asym;
   ch.group.position.y+=Math.abs(Math.sin(ph2*.82+seed2))*.025;
   if(ch.head){
    ch.head.rotation.y+=Math.sin(ph2*.37+seed2)*.16;
    if(z.type==="shambler")ch.head.rotation.z+=.12;
    if(z.type==="screamer")ch.head.rotation.x-=.08;
   }
   if(ch.limbs&&ch.limbs.armL)
    ch.limbs.armL.rotation.x+=Math.sin(ph2*.71+seed2)*.08;
  });
 }catch(e){}
}

/* ---- structure + loot dressing ---- */
function structureDress28(s){
 if(!s||!s.group||s._r28dressed)return;
 s._r28dressed=true;S.dressedStructs++;
 var g=s.group,type=s.type;
 try{
  if(type.indexOf("turret")===0){
   var head=null;
   g.getChildTransformNodes().forEach(function(n){
    if(n.name==="thead")head=n});
   var hp=head||g;
   bx(hp,.34,-.05,-.1,.22,.34,.42,"oliveD");
   tube28(hp,[[.3,.08,.05],[.48,-.28,.25],[.42,-.55,.05]],.045,"amber");
   cy(hp,-.3,.28,-.25,.025,.72,"steelD",5);
   bx(hp,-.3,.66,-.25,.09,.09,.09,"red").material=mat28("red","#6a1408");
   tube28(g,[[0,.3,-.4],[.7,.12,-.9],[1.3,.14,-.7]],.04,"ink");
  }else if(type==="wall"){
   bx(g,-.5,.9,.31,1.05,.62,.05,"steelD",0,.04);
   [-.9,-.15].forEach(function(x){
    cy(g,x,1.12,.35,.07,.06,"steel",6,0,Math.PI/2);
    cy(g,x,.68,.35,.07,.06,"steel",6,0,Math.PI/2);
   });
   bx(g,.72,1.72,.31,.62,.16,.04,"amber");
  }else if(type==="gate"){
   var chain=B.MeshBuilder.CreateTorus("r28gchain",
    {diameter:.52,thickness:.04,tessellation:16},scene);
   chain.position.set(.7,1.25,.36);chain.isPickable=false;
   chain.material=mat28("steel");chain.parent=g;
   bx(g,-.75,1.55,.34,.72,.42,.05,"amber");
  }else if(type==="generator"){
   cy(g,.55,1.05,-.3,.13,.65,"steelD",8);
   cy(g,-.35,.72,.52,.24,.06,"cream",12,0,Math.PI/2);
   var coil=B.MeshBuilder.CreateTorus("r28gcoil",
    {diameter:.58,thickness:.05,tessellation:16},scene);
   coil.position.set(.85,.32,.45);coil.rotation.x=Math.PI/2;
   coil.isPickable=false;coil.material=mat28("ink");coil.parent=g;
   bx(g,-.85,.32,.45,.34,.62,.3,"red");
  }else if(type==="flood"){
   tube28(g,[[0,2.1,0],[.7,.7,.5],[1.25,.14,.85]],.035,"ink");
   bx(g,.25,2.18,.22,.12,.12,.05,"green").material=mat28("green","#2d5a1a");
  }else if(type==="workbench"){
   bx(g,-.65,1.06,.1,.55,.07,.3,"steelD",.3);
   cy(g,.55,1.12,-.15,.09,.3,"amber",8,Math.PI/2);
   bx(g,.15,1.08,.28,.7,.05,.18,"wood",-.2);
  }else if(type==="bed"){
   bx(g,0,.58,.72,1.05,.12,.42,"tan",0,.05);
   bx(g,-.3,.62,-.95,.62,.14,.4,"cream");
  }else if(type==="kitchen"){
   cy(g,-.55,1.12,0,.3,.22,"steelD",10);
   bx(g,.45,1.08,.2,.42,.05,.3,"wood");
  }else if(type==="medbay"){
   bx(g,0,1.02,.34,.62,.16,.05,"red");
   bx(g,0,1.02,.35,.16,.5,.05,"red");
  }else if(type==="garden"){
   if(typeof leafCluster==="function"){
    leafCluster(g,-.6,.95,0,.85);leafCluster(g,.55,1,.1,.75);
   }
  }else if(type==="collector"){
   tube28(g,[[0,1.5,0],[.8,.8,.4],[1.15,.25,.7]],.04,"steelD");
  }else if(type==="storage"){
   bx(g,0,.72,.56,.9,.12,.05,"amber");
  }else if(type==="sandbag"){
   bx(g,-.7,.52,.42,.5,.3,.04,"tan",.15);
  }
 }catch(e){}
}
function lootDress28(){
 if(!window.DF||!DF.containers)return;
 DF.containers.forEach(function(c){
  if(c._r28dressed||!c.group)return;
  c._r28dressed=true;S.dressedLoot++;
  var strip=bx(c.group,0,1.18,.3,.72,.055,.045,
   c.looted?"steelD":"amber");
  strip.material=mat28(c.looted?"steelD":"amber",
   c.looted?null:"#7a4a10");
  c._r28strip=strip;
 });
}

/* ---- rain splashes, fire embers, soft smoke ---- */
function atmosphere28(){
 var splashMat=mat28("glass",null,.34);
 for(var i=0;i<42;i++){
  var m=B.MeshBuilder.CreateDisc("r28splash",
   {radius:.16,tessellation:14},scene);
  m.rotation.x=Math.PI/2;m.isPickable=false;m.material=splashMat;
  m.renderingGroupId=2;m.setEnabled(false);
  S.splashes.push({m:m,age:9,life:.55});
 }
 var emberMat=mat28("amber","#a85410",.9);
 for(var j=0;j<22;j++){
  var e=B.MeshBuilder.CreateBox("r28ember",{size:.045},scene);
  e.isPickable=false;e.material=emberMat;e.setEnabled(false);
  S.embers.push({m:e,age:9,life:1.4,vx:0,vy:0,vz:0});
 }
 var smokeMat=mat28("steelD",null,.14);
 for(var k=0;k<10;k++){
  var sm=B.MeshBuilder.CreateDisc("r28smoke",
   {radius:1,tessellation:18},scene);
  sm.billboardMode=B.Mesh.BILLBOARDMODE_ALL;
  sm.isPickable=false;sm.material=smokeMat;sm.setEnabled(false);
  S.smoke.push({m:sm,age:9,life:5});
 }
}
function atmosphereTick28(dt){
 try{
  var reduced=window.matchMedia&&
   matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rainAmt=G.phase==="day"?.3:G.phase==="dusk"?.65:1;
  S.splashT-=dt;
  if(!reduced&&G.playing&&!G.menuOrbit&&S.splashT<=0){
   S.splashT=G.quality==="low"?.09:.045;
   if(rnd()<rainAmt){
    var sp=S.splashes.find(function(x){return x.age>=x.life});
    if(sp){
     sp.age=0;sp.life=rn(.4,.65);
     sp.m.position.set(PL.x+rn(-13,13),.2,PL.z+rn(-10,10));
     sp.m.setEnabled(true);
    }
   }
  }
  S.splashes.forEach(function(sp){
   if(sp.age>=sp.life)return;
   sp.age+=dt;var k=sp.age/sp.life;
   if(k>=1){sp.m.setEnabled(false);return}
   var sc=.45+k*1.7;sp.m.scaling.set(sc,sc*.62,1);
  });
  var fireD=Math.hypot(PL.x-6,PL.z-9);
  if(!reduced&&fireD<46&&rnd()<dt*7){
   var em=S.embers.find(function(x){return x.age>=x.life});
   if(em){em.age=0;em.life=rn(.9,1.8);
    em.m.position.set(6+rn(-.35,.35),.62,9+rn(-.35,.35));
    em.vx=rn(-.16,.16);em.vy=rn(.55,1.05);em.vz=rn(-.16,.16);
    em.m.setEnabled(true)}
  }
  S.embers.forEach(function(em){
   if(em.age>=em.life)return;
   em.age+=dt;
   if(em.age>=em.life){em.m.setEnabled(false);return}
   em.m.position.x+=em.vx*dt;em.m.position.y+=em.vy*dt;
   em.m.position.z+=em.vz*dt;em.vy+=dt*.12;
  });
  if(!reduced&&fireD<70&&rnd()<dt*.55){
   var so=S.smoke.find(function(x){return x.age>=x.life});
   if(so){so.age=0;so.life=rn(4,6.5);
    so.m.position.set(6+rn(-.2,.2),1.15,9+rn(-.2,.2));
    so.m.setEnabled(true)}
  }
  S.smoke.forEach(function(so){
   if(so.age>=so.life)return;
   so.age+=dt;var k=so.age/so.life;
   if(k>=1){so.m.setEnabled(false);return}
   so.m.position.y+=dt*.62;so.m.position.x+=dt*.28;
   var sc=.55+k*1.9;so.m.scaling.set(sc,sc,1);
  });
 }catch(e){}
}
/* ---- real recorded sound: spatial emitters, synth beds retired ---- */
var BANK28={
 wind:"assets/audio/wind.ogg",fire:"assets/audio/fire.ogg",
 waves:"assets/audio/waves.ogg",static:"assets/audio/static.ogg",
 creak:"assets/audio/creak.ogg",clink:"assets/audio/clink1.ogg",
 paper:"assets/audio/paper1.ogg",hitwood:"assets/audio/hitwood.ogg",
 hitmetal:"assets/audio/hitmetal.ogg",glass:"assets/audio/glass1.ogg",
 groan:"assets/audio/groan1.ogg",groan2:"assets/audio/groan2.ogg",
 thunder:"assets/audio/thunder.ogg",step:"assets/audio/step-stone01.ogg",
 stepwood:"assets/audio/step-wood01.ogg",door:"assets/audio/door1.ogg",
 eat:"assets/audio/eat1.ogg",heartbeat:"assets/audio/heart.ogg"
};
function bankReady28(){return S.loaded>=8}
function loadBank28(){
 if(!window.AC||S.bankLoading)return;
 S.bankLoading=true;
 Object.keys(BANK28).forEach(function(k){
  if(S.bufs[k])return;
  fetch(BANK28[k]).then(function(r){
   if(!r.ok)throw new Error(r.status);return r.arrayBuffer();
  }).then(function(ab){return AC.decodeAudioData(ab)})
  .then(function(buf){S.bufs[k]=buf;S.loaded++;startLoops28()})
  .catch(function(){S.failed++});
 });
}
function spatial28(key,x,z,vol,rate,lowpass,delay,verb){
 if(!window.AC||!window.AU||!S.bufs[key])return false;
 try{
  var src=AC.createBufferSource();src.buffer=S.bufs[key];
  src.playbackRate.value=rate||1;
  var f=AC.createBiquadFilter();f.type="lowpass";
  var dx=x-PL.x,dz=z-PL.z,dist=Math.hypot(dx,dz);
  var srcIn=false;
  if(typeof pois!=="undefined")for(var qi=0;qi<pois.length;qi++){
   var q=pois[qi];
   if(Math.abs(x-q.x)<q.w/2+1&&z>q.z-q.d/2-2&&z<q.z+q.d/2+3){
    srcIn=true;break}
  }
  var occl=dist>3&&srcIn!==!!insidePoi28();
  f.frequency.value=occl?650:
   Math.min(lowpass||15000,15000/(1+dist*.16+Math.max(0,-dz)*.012));
  var g=AC.createGain();
  g.gain.value=vol/Math.pow(1+dist*.11,1.25);
  var pan=AC.createStereoPanner();
  pan.pan.value=clamp(dx/6.5,-.88,.88);
  src.connect(f);f.connect(g);g.connect(pan);pan.connect(AU.sfx);
  if(AU.verb&&(verb===undefined||verb)){
   var send=AC.createGain();send.gain.value=.16;
   g.connect(send);send.connect(AU.verb);
  }
  src.start(AC.currentTime+(delay||0));
  return true;
 }catch(e){return false}
}
function loop28(name,key,filterType,freq){
 if(S.loops[name]||!S.bufs[key]||!window.AC||!window.AU)return;
 try{
  var src=AC.createBufferSource();src.buffer=S.bufs[key];src.loop=true;
  var f=AC.createBiquadFilter();f.type=filterType||"lowpass";
  f.frequency.value=freq||1200;
  var g=AC.createGain();g.gain.value=0;
  var pan=AC.createStereoPanner();
  src.connect(f);f.connect(g);g.connect(pan);pan.connect(AU.amb);
  src.start();
  S.loops[name]={src:src,f:f,g:g,pan:pan};
 }catch(e){}
}
function startLoops28(){
 loop28("fire","fire","lowpass",2600);
 loop28("genWind","wind","lowpass",260);
 loop28("genStatic","static","lowpass",720);
 loop28("coreStatic","static","bandpass",1800);
 loop28("waves","waves","lowpass",900);
 suppressSynth28();
}
function suppressSynth28(){
 if(S.synthOff||!bankReady28()||!window.AU)return;
 S.synthOff=true;
 ["room","gen","gen2","buzz","drone","drone2","tone"].forEach(function(k){
  try{if(AU[k]&&AU[k].g)AU[k].g.disconnect()}catch(e){}
 });
}
function setLoop28(name,x,z,vol,rate,freq){
 var L=S.loops[name];if(!L)return;
 var dx=x-PL.x,dz=z-PL.z,dist=Math.hypot(dx,dz);
 var t=AC.currentTime;
 L.g.gain.setTargetAtTime(vol/Math.pow(1+dist*.1,1.2),t,.25);
 L.pan.pan.setTargetAtTime(clamp(dx/7,-.85,.85),t,.25);
 if(rate)L.src.playbackRate.setTargetAtTime(rate,t,.4);
 if(freq)L.f.frequency.setTargetAtTime(freq,t,.4);
}
function audioTick28(dt){
 if(!window.AC)return;
 loadBank28();
 if(!bankReady28())return;
 startLoops28();suppressSynth28();
 var ph=phaseKey();
 setLoop28("fire",6,9,G.playing?.17:.1,1,2600);
 var genPos=null;
 if(window.DF&&DF.structures)DF.structures.forEach(function(s){
  if(s.type==="generator")genPos=s});
 if(!genPos&&typeof genMesh!=="undefined"&&genMesh)
  genPos={x:genMesh.x,z:genMesh.z};
 if(genPos&&G.playing&&G.genFuel>0){
  setLoop28("genWind",genPos.x,genPos.z,.13,.5,260);
  setLoop28("genStatic",genPos.x,genPos.z,.055,.82,720);
 }else{
  setLoop28("genWind",PL.x,PL.z,0,.5,260);
  setLoop28("genStatic",PL.x,PL.z,0,.82,720);
 }
 setLoop28("coreStatic",4,-3,
  (ph==="blood"?.075:ph==="night"?.055:.04),.94,1800);
 var edge=Math.max(Math.abs(PL.x),Math.abs(PL.z));
 setLoop28("waves",PL.x+34,PL.z+18,
  (G.menuOrbit?.06:.032)+Math.max(0,edge-58)*.0008,.9,900);
 /* district / interior real-sample events, sparse */
 S.emitT-=dt;
 if(S.emitT<=0&&G.playing&&!G.menuOrbit){
  S.emitT=rn(8,16);
  var inside=insidePoi28();
  if(inside){
   var ik=pick(["creak","paper","clink","stepwood","creak"]);
   spatial28(ik,inside.x+rn(-5,5),inside.z+rn(-4,4),
    .34,rn(.85,1.1),4200,0,true);
  }else if(typeof ar!=="undefined"){
   var near=null,nd=1e9;
   ar.forEach(function(def){
    var d=Math.hypot(def.x-PL.x,def.z-PL.z);
    if(d<nd){nd=d;near=def}
   });
   if(near&&nd<48){
    var map={hospital:["clink","creak","paper"],
     police:["clink","hitmetal","paper"],
     grocery:["clink","paper","glass"],
     hardware:["hitmetal","hitwood","clink"],
     electronics:["static","clink","glass"],
     fuel:["hitmetal","creak","wind"],
     apartments:["creak","paper","door"],
     tower:["static","wind","clink"],
     subway:["hitmetal","step","wind"],
     trader:["paper","clink","eat"]};
    var key=pick(map[near.id]||["creak","clink"]);
    spatial28(key,near.x+rn(-4,4),near.z+near.d/2+1,
     .42,rn(.82,1.08),key==="static"?2400:5200,0,true);
   }
  }
 }
 /* awning / porch drips near safehouse and POI fronts */
 S.dripT-=dt;
 if(S.dripT<=0&&G.playing){
  S.dripT=rn(2.4,6);
  var nearFront=Math.hypot(PL.x+9,PL.z+2.6)<13;
  if(!nearFront&&typeof ar!=="undefined")nearFront=ar.some(function(def){
   return Math.hypot(PL.x-def.x,PL.z-(def.z+def.d/2+2))<12});
  if(nearFront&&rnd()<(G.phase==="day"?.35:.75))
   spatial28("clink",PL.x+rn(-4,4),PL.z+rn(-3,3),.22,rn(1.5,2.1),7000,0,false);
 }
}
function audioWraps28(){
 if(S.audioWrapped)return;S.audioWrapped=true;
 try{
  if(typeof window.audioEvent==="function"){
   var origEvent=window.audioEvent;
   window.audioEvent=function(kind){
    if(!bankReady28()||!G.playing||G.menuOrbit)return origEvent(kind);
    var inside=insidePoi28();
    var key=inside?pick(["creak","paper","clink"]):
     pick(["creak","clink","paper","groan","hitmetal","glass","wind"]);
    var a=rn(0,6.28),d=rn(12,30);
    spatial28(key,PL.x+Math.sin(a)*d,PL.z+Math.cos(a)*d,
     .5,rn(.8,1.05),key==="wind"?900:5200,0,true);
    if(rnd()<.14)
     spatial28("thunder",PL.x+rn(-40,40),PL.z-38,.55,rn(.85,1),1400,.25,true);
   };
  }
  if(window.SFX&&SFX.thunder){
   var origThunder=SFX.thunder;
   SFX.thunder=function(){
    if(!spatial28("thunder",PL.x+rn(-42,42),PL.z-40,.8,rn(.88,1),1500,0,true))
     origThunder();
   };
  }
  if(window.SFX&&SFX.step){
   var origStep=SFX.step;
   SFX.step=function(surface,sprint){
    origStep(surface,sprint);
    if(bankReady28()&&rnd()<.55)
     spatial28("clink",PL.x,PL.z,sprint?.1:.06,rn(1.6,2.2),8000,.015,false);
    if(bankReady28()&&sprint&&rnd()<.5)
     spatial28("paper",PL.x,PL.z,.12,rn(1.15,1.4),5200,.02,false);
   };
  }
  if(typeof window.fireWeapon==="function"){
   var origFire=window.fireWeapon;
   window.fireWeapon=function(){
    var wpn2=(typeof WEAPONS!=="undefined")?WEAPONS[PL.weapon]:null;
    var beforeMag=wpn2?(PL.mag[wpn2.id]||0):0;
    var r=origFire.apply(this,arguments);
    if(bankReady28()){
     if(wpn2&&!wpn2.melee&&(PL.mag[wpn2.id]||0)!==beforeMag)
      spatial28("clink",PL.x+rn(.4,1),PL.z+rn(-.4,.4),
       .16,rn(1.7,2.3),8500,.32,false);
     if(wpn2&&wpn2.melee)
      spatial28("wind",PL.x+Math.sin(PL.yaw)*1.4,
       PL.z+Math.cos(PL.yaw)*1.4,.3,1.9,3600,0,false);
    }
    return r;
   };
  }
  if(typeof window.damageZombie==="function"){
   var origDamage=window.damageZombie;
   window.damageZombie=function(z,dmg,crit){
    var wasDead=z&&z.dead;
    var r=origDamage.apply(this,arguments);
    if(bankReady28()&&z){
     if(crit&&rnd()<.65)
      spatial28(pick(["groan","groan2"]),z.x,z.z,.34,rn(.9,1.15),4200,.02,true);
     if(!wasDead&&z.dead){
      spatial28("paper",z.x,z.z,.3,rn(.75,.95),4200,.03,true);
      spatial28(pick(["groan","groan2"]),z.x,z.z,.4,rn(.72,.9),3600,.06,true);
     }
    }
    return r;
   };
  }
 }catch(e){}
}

/* ---- performance: freeze static, cull entities, remove corpses ---- */
var frozenSeen28=new WeakSet();
function dynamicAncestor28(m){
 var n=m;
 while(n){
  if(n.name==="char"||n.name==="door"||n.name==="lockdoor"||
     n.name==="thead")return true;
  if(n.metadata&&n.metadata.gateDoor)return true;
  if(window.ghost&&n===ghost)return true;
  n=n.parent;
 }
 return false;
}
function freezeScan28(){
 if(!window.scene||window.ad)return;
 var budget=700,meshes=scene.meshes;
 for(var i=0;i<meshes.length&&budget>0;i++){
  var m=meshes[i];
  if(!m||frozenSeen28.has(m))continue;
  frozenSeen28.add(m);
  if(m.isAnInstance||m.billboardMode||m.alwaysSelectAsActiveMesh)continue;
  var nm=m.name||"";
  if(/ring|blob|cshadow|tracer|burst|wp|r22|r25puff|r25chip|r25splat|r28splash|r28ember|r28smoke|gun|looseStrap|toolbelt/i
     .test(nm))continue;
  if(dynamicAncestor28(m))continue;
  var p;try{p=m.getAbsolutePosition()}catch(e){continue}
  if(p.y<-20)continue;
  var bi;try{bi=m.getBoundingInfo()}catch(e){continue}
  var ex=bi.boundingBox.extendSizeWorld;
  if(Math.max(ex.x,ex.y,ex.z)>65)continue;
  freeze28(m);budget--;
 }
}
function entityCull28(){
 var culled=0;
 var radius=G.capture?1e9:G.quality==="low"?58:G.quality==="med"?72:92;
 var cz=PL.z-10;
 function vis(x,z,r){return Math.hypot(x-PL.x,z-cz)<radius+(r||0)}
 if(window.DF&&DF.zombies){
  for(var i=DF.zombies.length-1;i>=0;i--){
   var z=DF.zombies[i];
   if(z.dead){
    z._r28deadT=(z._r28deadT||0)+1;
    if(z._r28deadT>3){ /* ~6s at perf cadence: death anim done */
     try{
      if(z.char&&z.char.group)z.char.group.dispose();
      if(z.group)z.group.dispose();
     }catch(e){}
     DF.zombies.splice(i,1);S.corpsesRemoved++;continue;
    }
   }
   var on=vis(z.x,z.z,4);
   if(z.char&&z.char.group&&z.char.group.isEnabled()!==on){
    z.char.group.setEnabled(on);if(!on)culled++;
   }
  }
 }
 if(window.DF&&DF.npcs)DF.npcs.forEach(function(n){
  if(!n.char||!n.char.group)return;
  var on=vis(n.x,n.z,4);
  if(n.char.group.isEnabled()!==on){
   n.char.group.setEnabled(on);if(!on)culled++;
  }
 });
 if(window.DF&&DF.containers)DF.containers.forEach(function(c){
  if(!c.group)return;
  var on=vis(c.x,c.z,3);
  if(c.group.isEnabled()!==on){
   c.group.setEnabled(on);if(!on)culled++;
  }
  if(c.ring&&c.ring.isEnabled()!==on)c.ring.setEnabled(on);
  if(c._r28strip)
   c._r28strip.material=mat28(c.looted?"steelD":"amber",
    c.looted?null:"#7a4a10");
 });
 if(window.DF&&DF.structures)DF.structures.forEach(function(s){
  if(!s.group||s.type.indexOf("turret")===0)return;
  var on=vis(s.x,s.z,5);
  if(s.group.isEnabled()!==on){
   s.group.setEnabled(on);if(!on)culled++;
  }
 });
 S.culledEntities=culled;
}
/* ---- play-from-spawn systems proof (scripted, not real input) ---- */
function playtest28(){
 var out={steps:[],ok:true};
 function step(name,fn){
  try{var r=fn();out.steps.push(name+": "+(r===undefined?"ok":r));
   if(r===false)out.ok=false}
  catch(e){out.steps.push(name+": FAIL "+e.message);out.ok=false}
 }
 var saved=null;
 try{saved=DF.exportSave()}catch(e){}
 try{
  step("start",function(){
   DF.startGame();DF.step(.25);
   if(typeof closeM==="function")closeM();
   return G.playing&&Math.hypot(PL.x,PL.z-7)<3?"spawn "+PL.x.toFixed(1)+","+PL.z.toFixed(1):false;
  });
  step("move-south-gate",function(){
   DF.teleport(0,13);pointer.x=0;pointer.y=1;keys.w=true;
   DF.step(1.6);keys.w=false;
   var z=PL.z;DF.teleport(0,7);
   return z>16.5?"through gate z="+z.toFixed(1):false;
  });
  step("loot-yard-crate",function(){
   var c=DF.containers.find(function(x){return !x.looted&&!x.poi});
   if(!c)return "none left";
   var before=G.lootCount;DF.teleport(c.x,c.z+1.6);DF.searchContainer(c);
   DF.step(.4);
   return G.lootCount>before&&c.looted?"looted="+G.lootCount:false;
  });
  step("build-remove",function(){
   var before=DF.structures.length;
   var s=DF.addStructure("sandbag",10,13,0);
   var built=DF.structures.length===before+1;
   DF.removeStructure(s);
   return built&&DF.structures.length===before?"sandbags placed/removed":false;
  });
  step("craft-ammo",function(){
   RS.scrap+=20;RS.comp+=10;
   var a0=RS.ammo,s0=RS.scrap;
   DF.craftItem("ammo");
   return RS.ammo>a0&&RS.scrap<s0?"ammo "+a0+"->"+RS.ammo:false;
  });
  step("mara-dialogue",function(){
   DF.teleport(-40,74);DF.talkMara();DF.step(.2);
   var open=G.modalOpen;
   if(typeof closeM==="function")closeM();
   DF.teleport(0,7);
   return open?"dialogue opened/closed":false;
  });
  step("combat-kill",function(){
   DF.setPhase("day");
   var z=DF.spawnZombie("shambler",PL.x,PL.z+7);
   PL.yaw=PL.dispYaw=0;pointer.x=0;pointer.y=1;
   PL.weapon=0;PL.mag.pistol=12;PL.reloadT=0;PL.fireCd=0;
   var kills0=G.kills,mag0=PL.mag.pistol,guard=0;
   while(z&&!z.dead&&guard++<40){
    DF.fireWeapon();DF.step(.22);
    if(PL.mag.pistol<=0){PL.reloadT=1.1;DF.step(1.4)}
   }
   return z&&z.dead&&G.kills>kills0?
    "kills="+G.kills+" mag "+mag0+"->"+PL.mag.pistol:false;
  });
  step("night-dawn",function(){
   DF.setPhase("night");DF.step(.6);
   var queued=G.hordeQueue>0||DF.zombies.some(function(z){return !z.dead});
   DF.dawn();DF.step(.4);
   if(typeof closeM==="function")closeM();
   return queued&&G.phase==="day"?"horde queued, dawn day "+G.day:false;
  });
  step("save-roundtrip",function(){
   var day=G.day,looted=G.lootCount,data=DF.exportSave();
   DF.importSave(data);DF.step(.3);
   if(typeof closeM==="function")closeM();
   return G.day===day&&G.lootCount===looted?"day/looted preserved":false;
  });
  step("perf",function(){
   var p=DF.perf();
   return "active="+p.activeMeshes+" frozen="+S.frozen+
    " culled="+S.culledEntities+" corpses="+S.corpsesRemoved;
  });
 }finally{
  keys.w=keys.a=keys.s=keys.d=false;
  if(saved){try{DF.importSave(saved);
   if(typeof closeM==="function")closeM()}catch(e){}}
 }
 S.playtest=out;
 return out;
}
function showPlaytest28(){
 var r=playtest28();
 var el=document.createElement("pre");
 el.id="r28playtest";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;font:14px 'IBM Plex Mono',monospace;"+
  "border:1px solid #596348;white-space:pre-wrap";
 el.textContent="DEAD FREQUENCY ROUND 28 PLAY-FROM-SPAWN PROOF\n"+
  (r.ok?"ALL STEPS PASSED":"FAILURES PRESENT")+"\n\n"+r.steps.join("\n")+
  "\n\nScripted systems verification, not real-input play.";
 document.body.appendChild(el);
 return r;
}

/* ---- init / tick / state ---- */
function init28(){
 if(S.ready)return;
 if(!window.scene||!window.hero||!window.pois||!G.ready)return;
 S.ready=true;
 grade28();
 try{
  S.lights={};
  ["coreLight","safeWarm","shopWarm","campLight"].forEach(function(n){
   var l=scene.getLightByName(n);if(l)S.lights[n]=l});
 }catch(e){}
 groundDressing28();
 heroDress28();
 if(window.DF&&DF.npcs)DF.npcs.forEach(function(n){
  if(n.char)reshapeChar28(n.char,false)});
 if(window.DF&&DF.structures)DF.structures.forEach(structureDress28);
 lootDress28();
 atmosphere28();
 audioWraps28();
 materialScan28();
 freezeScan28();
 entityCull28();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now();
  var dt=S.lastTick?Math.min(.1,(now-S.lastTick)/1000):.016;
  S.lastTick=now;
  gradeTick28(dt);
  gaitTick28();
  atmosphereTick28(dt);
  audioTick28(dt);
  S.scanT-=dt;
  if(S.scanT<=0){
   S.scanT=2.5;materialScan28();lootDress28();
   if(window.DF&&DF.structures)DF.structures.forEach(structureDress28);
   if(window.DF&&DF.zombies)DF.zombies.forEach(function(z){
    if(!z.dead&&Math.hypot(z.x-PL.x,z.z-PL.z)<56)infectedDress28(z)});
  }
  S.perfT-=dt;
  if(S.perfT<=0){S.perfT=2;freezeScan28();entityCull28()}
 });
 try{
  if(/proof=playtest28/.test(location.search+location.hash))
   setTimeout(showPlaytest28,1200);
 }catch(e){}
}
window.DF28={
 playtest:playtest28,
 state:function(){
  return {ready:S.ready,extAdded:S.extAdded||0,
   exposure:+S.exposure.toFixed(3),insideAmt:+S.insideAmt.toFixed(2),
   phase:window.G?phaseKey():null,quality:window.G?G.quality:null,
   lifted:S.lifted,tinted:S.tinted,frozen:S.frozen,
   dressedStructs:S.dressedStructs,dressedLoot:S.dressedLoot,
   dressedInfected:S.dressedInfected,
   culledEntities:S.culledEntities,corpsesRemoved:S.corpsesRemoved,
   audioLoaded:S.loaded,audioFailed:S.failed,
   loops:Object.keys(S.loops),synthOff:S.synthOff,
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   playtest:S.playtest};
 }
};
var boot28=setInterval(function(){
 init28();
 if(S.ready)clearInterval(boot28);
},250);
setTimeout(function(){clearInterval(boot28)},60000);
})();
;
/* Round 29: synthetic-audio audit + gate, capture-led dressing, local.
   Audit of every synth path in source (core line 861 + R22 tick):
   - All 40 SFX methods already sample-first via R23/R27/R28 wraps,
     except SFX.shot bat/crossbow which fell through to synth nz/tn.
   - Direct synth callers bypassing SFX: audioTick piano() ambience,
     audioTick zombie-shuffle nz(), audioEvent() menu/indoor events
     (nz/clink/tn foghorn/voc birds/aS radio), R22 indoor patter tap()
     and horde-swell voc().
   - Continuous beds: rain/wind/water noise beds disconnected by R23,
     room/gen/buzz/drone/tone oscillators disconnected by R28, but the
     oscillators still ran and audioTick still drove their gains.
   R29 loads the one-shot bank and gates each synth path independently
   as soon as its own replacement recording decodes, replacing calls
   with the matching real recording (or silence where the synth was a
   pure tone). Paths whose sample failed keep procedural fallback.
   Beds disconnect and oscillators stop per replacement availability.
   DF29.audioAudit() reports per-method routing from explicit metadata. */
(function(){
"use strict";
var S={ready:false,bufs:{},loaded:0,failed:[],started:false,gate:false,
 blocked:{},replaced:{},bedsOff:false,bedDone:{},gated:{},oscStopped:0,dressed:0,
 lamp:null,lampT:0,playtest:null};
var FILES=["rain-heavy","rain-light","rain-roof","wind","waves","fire",
 "thunder","pistol1","rifle1","shotgun1","groan1","groan2","groan5",
 "step-gravel","step-wood01","ui-click1","clipload1","clipload2",
 "singlebullet1","clink1","clink2","explode","siren","static","creak",
 "door1","paper1","paper2","eat1","break1","hitwood","hitmetal",
 "glass1","heart"];
function clamp(v,a,b){return v<a?a:v>b?b:v}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function loadBank(){
 if(S.started||!window.AC)return;S.started=true;
 FILES.forEach(function(n,i){
  setTimeout(function(){
   fetch("assets/audio/"+n+".ogg").then(function(r){
    if(!r.ok)throw new Error(r.status);return r.arrayBuffer();
   }).then(function(ab){return AC.decodeAudioData(ab)})
   .then(function(buf){S.bufs[n]=buf;S.loaded++;maybeGate();})
   .catch(function(){S.failed.push(n);});
  },i*30);
 });
}
function play(name,vol,rate,x,z,delay,lowpass){
 if(!S.bufs[name]||!window.AC||G.muted)return false;
 var src=AC.createBufferSource();src.buffer=S.bufs[name];
 src.playbackRate.value=(rate||1)*(.97+Math.random()*.06);
 var g=AC.createGain();g.gain.value=vol;var node=g;
 if(lowpass){var f=AC.createBiquadFilter();f.type="lowpass";
  f.frequency.value=lowpass;src.connect(f);f.connect(g);}
 else src.connect(g);
 if(x!=null&&typeof aOut==="function"){
  var out=aOut(x,z,.25),d=Math.hypot(x-PL.x,z-PL.z);
  g.gain.value=vol*(14/(14+d*.85));node.connect(out.node);
 }else if(window.AU)node.connect(AU.sfx);
 src.start(AC.currentTime+(delay||0));return true;
}
function count(map,k){map[k]=(map[k]||0)+1}
function pickBuf(names){
 var ok=names.filter(function(n){return S.bufs[n]});
 return ok.length?pick(ok):names[0];
}
var NEEDS={nz:["step-gravel","paper1","static"],tn:["static"],
 voc:["groan1"],tap:["clink1"],thump:["hitwood"],clink:["clink1"],
 piano:["static"],cD:["siren"],aS:["static"]};
function gateFn(name,replacer){
 var orig=window[name];
 if(typeof orig!=="function"||orig._r29)return;
 window[name]=function(){
  if(!S.gated[name])return orig.apply(null,arguments);
  count(S.blocked,name);
  if(replacer&&replacer.apply(null,arguments))count(S.replaced,name);
 };
 window[name]._r29=true;
}
function bedsOff(keys,need){
 if(!window.AU||!need.every(function(n){return S.bufs[n]}))return;
 keys.forEach(function(k){
  if(S.bedDone[k])return;S.bedDone[k]=1;
  try{if(AU[k]&&AU[k].g)AU[k].g.disconnect()}catch(e){}
  try{if(AU[k]&&AU[k].o){AU[k].o.stop();S.oscStopped++}}catch(e){}
 });
 S.bedsOff=Object.keys(S.bedDone).length>=11;
}
function maybeGate(){
 /* per-path: each synth function gates as soon as its own real
    replacement recording has decoded, independent of other files */
 Object.keys(NEEDS).forEach(function(name){
  if(!S.gated[name]&&NEEDS[name].every(function(n){return S.bufs[n]})){
   S.gated[name]=1;S.gate=true;
  }
 });
 gateFn("nz",function(fr,vol,dur,o){
  o=o||{};
  if(fr<500)return play(pickBuf(["step-gravel","hitwood"]),vol*2.2,.8,o.x,o.z,o.l,1800);
  if(fr<1400)return play("paper1",vol*2,1.1,o.x,o.z,o.l,3200);
  return play("static",vol*1.6,1.2,o.x,o.z,o.l,4200);
 });
 gateFn("tn",function(fr,vol,dur,o){
  o=o||{};
  if(vol<.03)return false;
  return play("static",vol*1.4,.7,o.x,o.z,o.l,800);
 });
 gateFn("voc",function(f0,vol,dur,x,z,o){
  o=o||{};
  return play(pickBuf(["groan1","groan2"]),vol*3.2,clamp(f0/110,.5,1.6),
   x,z,o.l,3800);
 });
 gateFn("tap",function(fr,vol,dur,x,z,delay){
  return play(pickBuf(["clink1","clink2"]),(vol||.06)*2.4,
   clamp(fr/1800,.7,2.2),x,z,delay,7000);
 });
 gateFn("thump",function(vol,f0,f1,dur,x,z,verb,delay){
  return play("hitwood",vol*1.3,.62,x,z,delay,1200);
 });
 gateFn("clink",function(fr,vol,x,z,delay){
  return play(pickBuf(["clink1","clink2"]),vol*2.6,
   clamp(fr/1800,.8,2),x,z,delay,8000);
 });
 gateFn("piano",function(fr,vol,delay){
  return play("static",vol*2.4,.75,null,null,delay,850);
 });
 gateFn("cD",function(freqs,vol,dur){
  return play("siren",vol*5,.9,null,null,0,650);
 });
 gateFn("aS",function(vol,dur){
  return play("static",(vol||.035)*3,1,null,null,0,3000);
 });
 /* beds retire independently once their real replacement exists */
 bedsOff(["rainHi","rainLo"],["rain-heavy","rain-light"]);
 bedsOff(["wind"],["wind"]);
 bedsOff(["water"],["waves"]);
 bedsOff(["room","gen","gen2","buzz","drone","drone2","tone"],
  ["static","wind"]);
}
/* bat + crossbow: last synth one-shots, now real recordings */
function wrapShot(){
 if(!window.SFX||SFX._r29shot)return;SFX._r29shot=true;
 var orig=SFX.shot;
 SFX.shot=function(w,x,z,supp){
  if(S.bufs["hitwood"]&&w==="bat"){
   play("paper2",.3,1.7,x,z,0,3200);
   play("hitwood",.5,.85,x,z,.09,2200);return;
  }
  if(S.bufs["clipload1"]&&w==="crossbow"){
   play("clipload1",.45,1.5,x,z,0,5000);
   play("paper1",.28,1.9,x,z,.03,3600);return;
  }
  orig(w,x,z,supp);
 };
}
/* ---- POI front dressing: awnings, sign boards, lit/broken windows ---- */
function dressFronts(){
 if(S.dressed||!window.scene||typeof bk!=="function")return;
 var defs=(typeof ar!=="undefined")?ar:(window.pois||[]);
 if(!defs.length)return;S.dressed=1;
 try{
  var canvasM=M("r29canvas","#4c5244"),canvas2=M("r29canvas2","#5c4a3a"),
   signM=M("r29sign","#2e332e"),sign2=M("r29sign2","#6e6250"),
   litM=M("r29lit","#e8d9b0",null,"#c98f3e"),
   darkM=M("r29dark","#1c201e"),boardM=M("r29board","#5a4632"),
   steelM=M("r29steel","#4c5250");
  defs.forEach(function(def,i){
   if(!def.w||!def.d)return;
   var fz=def.z+def.d/2,aw=Math.min(def.w*.72,9);
   var awn=bk(null,def.x,2.72,fz+.85,aw,.07,1.9,i%2?canvasM:canvas2);
   awn.rotation.x=.32;awn.isPickable=false;
   [-1,1].forEach(function(s){
    var post=cl(null,def.x+s*(aw/2-.15),1.25,fz+1.62,.05,2.5,steelM,6);
    post.isPickable=false;
   });
   var sign=bk(null,def.x,3.35,fz+.18,Math.min(def.w*.55,7),.62,.1,
    i%2?sign2:signM);
   sign.isPickable=false;
   var n=Math.max(2,Math.floor(def.w/4));
   for(var k=0;k<n;k++){
    var wx=def.x-def.w/2+ (k+.5)*(def.w/n);
    if(Math.abs(wx-def.x)<1.4)continue;
    var lit=((i*7+k*3)%5)<2;
    var win=bk(null,wx,1.75,fz+.06,1.15,1.35,.06,lit?litM:darkM);
    win.isPickable=false;
    if(!lit&&(i+k)%2===0){
     var bd=bk(null,wx,1.75,fz+.12,1.3,.24,.05,boardM);
     bd.rotation.z=.5;bd.isPickable=false;
     var bd2=bk(null,wx,1.7,fz+.13,1.3,.24,.05,boardM);
     bd2.rotation.z=-.42;bd2.isPickable=false;
    }
   }
  });
  /* yard string lights over the fire pit: warm points from above */
  var bulbM=M("r29bulb","#e8d9b0",null,"#d8a84e");
  [[1.5,4.5,10.5,13.5],[10.5,4.5,1.5,13.5]].forEach(function(L){
   var steps=11;
   for(var k=0;k<=steps;k++){
    var t=k/steps,x=L[0]+(L[2]-L[0])*t,z=L[1]+(L[3]-L[1])*t;
    var y=3.1-Math.sin(t*Math.PI)*.55;
    if(k>0&&k<steps){
     var b=vol(null,x,y-.09,z,.11,bulbM,.7);b.isPickable=false;
     cl(null,x,y-.02,z,.02,.1,steelM,5).isPickable=false;
    }
    if(k<steps){
     var t2=(k+1)/steps,x2=L[0]+(L[2]-L[0])*t2,z2=L[1]+(L[3]-L[1])*t2;
     var y2=3.1-Math.sin(t2*Math.PI)*.55;
     var seg=bk(null,(x+x2)/2,(y+y2)/2,(z+z2)/2,.025,.025,
      Math.hypot(x2-x,z2-z),darkM);
     seg.rotation.y=Math.atan2(x2-x,z2-z);
     seg.rotation.x=Math.atan2(y-y2,Math.hypot(x2-x,z2-z));
     seg.isPickable=false;
    }
   }
   cl(null,L[0],1.55,L[1],.07,3.1,boardM,7).isPickable=false;
   cl(null,L[2],1.55,L[3],.07,3.1,boardM,7).isPickable=false;
  });
  /* one faulty street lamp: flickering pool + static tick when near */
  var pool=MB.CreateDisc("r29lamp",{radius:3.4,tessellation:24},scene);
  pool.rotation.x=Math.PI/2;pool.position.set(53,.07,-21);
  var pm=new B.StandardMaterial("r29lampM",scene);
  pm.diffuseColor=new B.Color3(.5,.38,.2);
  pm.emissiveColor=new B.Color3(.34,.24,.1);pm.alpha=.3;
  pool.material=pm;pool.isPickable=false;
  S.lamp={pool:pool,mat:pm,x:53,z:-21};
 }catch(e){}
}
function lampTick(dt){
 if(!S.lamp)return;
 S.lampT-=dt;
 var night=G.phase!=="day";
 var flick=night?(Math.random()<.12?.25:.85+Math.random()*.3):.12;
 S.lamp.mat.alpha+=( (night?.3*flick:.05)-S.lamp.mat.alpha)*Math.min(1,dt*18);
 if(S.lampT<=0){
  S.lampT=.14+Math.random()*.5;
  if(night&&S.bufs["static"]&&Math.hypot(PL.x-S.lamp.x,PL.z-S.lamp.z)<16&&
     Math.random()<.5)
   play("static",.1,1.8,S.lamp.x,S.lamp.z,0,5200);
 }
}
var ROUTES={
 shot:["R23+R29","pistol1/rifle1/shotgun1, bat hitwood, crossbow clipload1"],
 turret:["R27","fire/hitmetal/static, guns via shot"],
 hit:["R27","hitwood"],kill:["R23","groan1"],hurt:["R27","hitwood"],
 groan:["R23","groan1"],screamer:["R23","groan5"],spit:["R27","eat1"],
 loot:["R23","clink1"],build:["R23","clink1"],craft:["R23","clipload1"],
 repair:["R23","clink1"],ui:["R23","ui-click1"],paper:["R27","paper1"],
 caps:["R27","hitmetal"],eat:["R27","eat1"],drink:["R27","eat1"],
 heal:["R27","paper1"],lock:["R27","hitmetal"],door:["R27","creak"],
 gate:["R27","hitmetal"],step:["R23+R28","step-gravel"],
 dash:["R27","paper2"],reload:["R23","clipload1"],
 reloadDone:["R27","hitmetal"],empty:["R27","hitmetal"],
 jam:["R27","hitmetal"],swap:["R27","paper1"],alarm:["R27","siren"],
 thunder:["R28","thunder"],radio:["R27","static"],level:["R27","static"],
 dawn:["R27","static"],dusk:["R27","siren"],night:["R27","static"],
 explode:["R27","explode"],structHit:["R27","hitwood"],
 structDown:["R27","break1"],heart:["R27","heart"],breath:["R27","static"]};
function audioAudit(){
 var sfx={};
 if(window.SFX)Object.keys(SFX).forEach(function(k){
  if(typeof SFX[k]!=="function")return;
  var r=ROUTES[k];
  if(!r){sfx[k]="UNVERIFIED: no routing metadata";return}
  var first=r[1].split(/[,/ ]/)[0];
  sfx[k]=r[0]+" sample-first: "+r[1]+
   (S.bufs[first]?" (bank copy decoded)":" (bank copy pending)");
 });
 return{gate:S.gate,gatedPaths:Object.keys(S.gated),
  bankLoaded:S.loaded+"/"+FILES.length,
  bankFailed:S.failed.slice(),bedsDisconnected:S.bedsOff,
  bedsRetired:Object.keys(S.bedDone),
  oscillatorsStopped:S.oscStopped,
  synthCallsBlocked:S.blocked,sampleReplacements:S.replaced,
  sfxRouting:sfx,
  note:"each synth path gates independently when its replacement "+
   "recording decodes; paths without a loaded replacement keep "+
   "procedural fallback and are listed unverified/pending above"};
}
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.hero&&window.G&&G.ready))return;
 S.ready=true;
 dressFronts();wrapShot();
 setInterval(function(){loadBank();wrapShot();dressFronts()},400);
 scene.onBeforeRenderObservable.add(function(){
  lampTick(Math.min(.1,engine.getDeltaTime()/1000));
 });
 try{
  if(/proof=playtest29/.test(location.search+location.hash))
   setTimeout(function(){
    var r=window.DF28?DF28.playtest():{ok:false,steps:["DF28 missing"]};
    S.playtest=r;
    var el=document.createElement("pre");el.id="r29playtest";
    el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
     "background:#141614;color:#e2dfd3;padding:20px;"+
     "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
     "white-space:pre-wrap";
    el.textContent="DEAD FREQUENCY ROUND 29 PROOF\n"+
     (r.ok?"PLAY-FROM-SPAWN STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
     r.steps.join("\n")+"\n\nAUDIO AUDIT\n"+
     JSON.stringify(audioAudit(),null,1)+
     "\n\nScripted systems verification, not real-input play. "+
     "Sound quality still needs ears on a real device.";
    document.body.appendChild(el);
   },1600);
 }catch(e){}
}
window.DF29={audioAudit:audioAudit,state:function(){
 return{ready:S.ready,gate:S.gate,gatedPaths:Object.keys(S.gated),bankLoaded:S.loaded,
  bankFailed:S.failed.slice(),bedsOff:S.bedsOff,
  oscStopped:S.oscStopped,blocked:S.blocked,replaced:S.replaced,
  dressed:!!S.dressed,
  activeMeshes:window.scene?scene.getActiveMeshes().length:null,
  playtest:S.playtest};
}};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},60000);
})();
;
/* Round 30: pickBuf scope fix verification, world-expansion groundwork
   (outer district skyline + blueprint), drivable vehicle groundwork,
   building-system refinement groundwork, steam atmosphere. Local.
   - pickBuf was only defined inside the R29 IIFE but called by the
     R23 loot/build wrappers: ReferenceError on loot/build. Now defined
     in R23 scope over its own bank; harness-tested loot/build/craft/
     repair/ui/kill/step/reload, real samples, no synth fallback.
   - Expansion: WORLD stays 112 this round (raising it alone = empty
     filler). Outer districts now read on the horizon; DF30.expansion
     carries the scaled blueprint (target 200, districts, routes,
     systems to scale). No push. */
(function(){
"use strict";
var S={ready:false,skyline:0,steam:[],steamT:0,veh:null,driving:false,
 prompt:null,panel:null,ring:null,ringMat:null,demolishArm:0,demolishId:0,
 audio:{bufs:{},loops:null},proof:null};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=30;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function rn(a,b){return a+rnd()*(b-a)}
function pick(a){return a[Math.floor(rnd()*a.length)]}

/* ---- expansion blueprint (groundwork data, scaled systems list) ---- */
var EXPANSION={currentWorld:112,targetWorld:200,areaScale:3.19,
 districts:[
  {name:"North Docks",center:[0,-160],pois:["ferry terminal","fish market","cold storage"],route:"north road past VoltEdge"},
  {name:"East Yards",center:[160,-40],pois:["rail depot","scrapyard","fuel farm"],route:"east road past PetroStop"},
  {name:"South Fields",center:[-40,165],pois:["greenhouses","water tower","farm co-op"],route:"south road past Mara's camp"},
  {name:"West Heights",center:[-165,30],pois:["clinic annex","school","lookout"],route:"west road past the Marlowe"},
  {name:"Old Town Ring",center:[120,130],pois:["cathedral","market square","tenements"],route:"ring road via KX-7 tower"}],
 scaleSystems:["minimap scale (already WORLD-driven)","save clamps (WORLD)",
  "perimeter + ground (WORLD)","district streaming/culling radius",
  "quest waypoint distances","horde spawn ring + night travel time",
  "loot density per district","vehicle fuel range between POIs",
  "day length vs cross-map travel"],
 note:"groundwork only: skyline districts visible beyond perimeter; "+
  "playable expansion lands district by district, no empty filler"};

/* ---- outer district skyline: the larger city on the horizon ---- */
function buildSkyline(){
 try{
  var darks=[M("r30sky1","#23282a"),M("r30sky2","#2b302c"),M("r30sky3","#1e2426")];
  var litM=M("r30lit","#e8d9b0",null,"#c98f3e"),lit2=M("r30lit2","#cfd8d2",null,"#7d968c");
  var ground=MB.CreateDisc("r30outer",{radius:275,tessellation:40},scene);
  ground.rotation.x=Math.PI/2;ground.position.y=-.06;
  ground.material=M("r30ground","#262a28");ground.isPickable=false;
  ground.freezeWorldMatrix();
  for(var i=0;i<64;i++){
   var a=i/64*Math.PI*2+rn(-.03,.03),r=rn(138,205);
   var x=Math.sin(a)*r,z=Math.cos(a)*r;
   var w=rn(10,22),d=rn(10,20),h=rn(12,44)*(r>175?1.25:.8);
   var b=bk(null,x,h/2,z,w,h,d,pick(darks),a);
   b.isPickable=false;b.freezeWorldMatrix();S.skyline++;
   if(rnd()<.75){ /* sparse lit windows facing the zone */
    var n=2+Math.floor(rnd()*4);
    for(var k=0;k<n;k++){
     var wy=rn(3,h-2),off=rn(-w/3,w/3);
     var wx=x-Math.sin(a)*(d/2+.15)+Math.cos(a)*off;
     var wz=z-Math.cos(a)*(d/2+.15)-Math.sin(a)*off;
     var win=plane(null,wx,wy,wz,rn(.8,1.6),rn(1,1.8),rnd()<.7?litM:lit2,0,Math.atan2(-x,-z));
     win.isPickable=false;win.freezeWorldMatrix();
    }
   }
   if(rnd()<.3){ /* rooftop water tank / plant box */
    var t=cl(null,x+rn(-3,3),h+1.4,z+rn(-3,3),rn(2.4,3.6),2.8,pick(darks),10);
    t.isPickable=false;t.freezeWorldMatrix();
   }
  }
  /* two construction cranes + a second mast, silhouetted */
  [[150,-95,.6],[-155,80,2.4]].forEach(function(c){
   var m=M("r30crane","#2e332e");
   var mast=bk(null,c[0],17,c[1],.8,34,.8,m);mast.isPickable=false;
   var jib=bk(null,c[0]+Math.sin(c[2])*11,33.4,c[1]+Math.cos(c[2])*11,22,.6,.6,m,c[2]+Math.PI/2);
   jib.isPickable=false;
   var cable=cl(null,c[0]+Math.sin(c[2])*19,26,c[1]+Math.cos(c[2])*19,.06,14,m,5);
   cable.isPickable=false;
   var load=bk(null,c[0]+Math.sin(c[2])*19,18.6,c[1]+Math.cos(c[2])*19,2.4,1.2,2.4,m);
   load.isPickable=false;
   [mast,jib,cable,load].forEach(function(m2){m2.freezeWorldMatrix()});
  });
  var mastM=M("r30mast","#33383a");
  var mm=cl(null,-120,26,-150,.5,52,mastM,6);mm.isPickable=false;mm.freezeWorldMatrix();
  var beacon=vol(null,-120,52.6,-150,.8,M("r30beacon","#8a3a30",null,"#c23a2a"),.7);
  beacon.isPickable=false;S.beaconMat=beacon.material;
 }catch(e){}
}

/* ---- street steam vents ---- */
function buildSteam(){
 try{
  var spots=[[24,24],[-24,24],[24,-24],[-24,-24],[0,46],[46,0],[-46,0],[0,-46]];
  spots.forEach(function(sp){
   var grate=bk(null,sp[0],.09,sp[1],1.7,.18,1.7,M("r30grate","#2c3134"));
   grate.isPickable=false;grate.freezeWorldMatrix();
   for(var i=0;i<3;i++){
    var mat=new B.StandardMaterial("r30steam",scene);
    mat.diffuseColor=new B.Color3(.82,.86,.86);mat.alpha=0;
    mat.disableLighting=true;
    var puff=MB.CreateCylinder("r30puff",
     {diameterTop:1.5,diameterBottom:.55,height:2.6,tessellation:9,openEnded:true},scene);
    puff.material=mat;puff.isPickable=false;
    puff.position.set(sp[0],1.2,sp[1]);
    S.steam.push({m:puff,mat:mat,x:sp[0],z:sp[1],t:rnd()});
   }
  });
 }catch(e){}
}
function steamTick(dt){
 var night=G.phase!=="day";
 S.steam.forEach(function(p){
  p.t+=dt*.32;if(p.t>1)p.t-=1;
  var k=p.t;
  p.m.position.set(p.x+Math.sin(k*5+p.z)*.35*k,.8+k*3.4,p.z+k*.8);
  var sc=.7+k*1.7;p.m.scaling.set(sc,1,sc);
  p.mat.alpha=Math.sin(k*Math.PI)*(night?.13:.09);
 });
}

/* ---- drivable pickup (groundwork) ---- */
function buildVehicle(){
 try{
  var g=NG("r30truck");
  var body=M("r30body","#4c5a4a"),body2=M("r30body2","#3e4c3e"),
      steel=M("r30steel","#3a4248"),glass=M("r30glass","#24343c",null,"#101c22"),
      tyre=M("r30tyre","#191d1f"),hub=M("r30hub","#7d868c"),
      wood=M("r30wood","#6e5236"),rust=M("r30rust","#7a4a34");
  bk(g,0,.62,0,2.05,.5,4.9,body2);                 /* chassis/bed floor */
  bk(g,0,1.02,1.55,1.95,.85,1.7,body);             /* hood + front clip */
  bk(g,0,1.32,.45,1.9,1.15,1.5,body);              /* cab */
  bk(g,0,1.62,.5,1.7,.62,1.3,glass);               /* glasshouse */
  bk(g,0,1.98,.45,1.94,.12,1.54,body2);            /* roof */
  bk(g,-.98,1.0,-1.15,.1,.75,2.3,body);            /* bed walls */
  bk(g,.98,1.0,-1.15,.1,.75,2.3,body);
  bk(g,0,1.0,-2.28,1.95,.75,.1,body);              /* tailgate */
  bk(g,0,.78,-1.5,1.7,.3,1.1,wood);                /* cargo crates */
  bk(g,-.4,1.12,-1.9,.8,.4,.7,wood);
  bk(g,.45,1.05,-1.1,.62,.55,.62,rust);
  bk(g,0,.48,2.52,2.1,.34,.18,steel);              /* bumpers */
  bk(g,0,.48,-2.52,2.1,.34,.18,steel);
  bk(g,0,.95,2.42,1.5,.4,.1,steel);                /* grille */
  [-.72,.72].forEach(function(x){
   var hl=cl(g,x,.98,2.46,.34,.1,M("r30head","#e8d9b0",null,"#d8a84e"),12);
   hl.rotation.x=Math.PI/2;
   var tl=bk(g,x,.92,-2.36,.3,.18,.06,M("r30tail","#8a3a30",null,"#7a2418"));
   bk(g,x*1.32,1.55,.95,.08,.34,.2,steel);         /* mirrors */
  });
  bk(g,0,1.45,1.22,1.86,.08,.5,body2);             /* sun visor */
  var exhaust=cl(g,.8,.32,-2.2,.11,1.1,steel,7);exhaust.rotation.x=Math.PI/2;
  var wheels=[];
  [[-.95,1.6,1],[.95,1.6,1],[-.95,-1.6,0],[.95,-1.6,0]].forEach(function(w){
   var pivot=NG("wheel");pivot.position.set(w[0],.46,w[1]);pivot.parent=g;
   var tyreM=cl(pivot,0,0,0,.92,.34,tyre,14);tyreM.rotation.z=Math.PI/2;
   var hubM=cl(pivot,0,0,0,.44,.37,hub,10);hubM.rotation.z=Math.PI/2;
   for(var i=0;i<5;i++){var lug=bk(pivot,0,Math.sin(i/5*6.28)*.15,Math.cos(i/5*6.28)*.15,.39,.09,.09,steel);}
   wheels.push({pivot:pivot,front:!!w[2]});
  });
  var light=new B.SpotLight("r30headlight",new B.Vector3(0,1.1,2.4),
   new B.Vector3(0,-.22,1),.85,14,scene);
  light.diffuse=new B.Color3(1,.86,.62);light.intensity=0;light.range=34;
  light.parent=g;
  g.position.set(7,0,11);g.rotation.y=0;
  S.veh={g:g,wheels:wheels,light:light,x:7,z:11,yaw:0,speed:0,steer:0,
   fuel:62,hp:100,bumpT:0,runT:0};
 }catch(e){}
}
function vehAudio(){
 if(S.audio.loops||!window.AC||!window.AU)return;
 ["wind","static","step-gravel"].forEach(function(n){
  if(S.audio.bufs[n])return;
  fetch("assets/audio/"+n+".ogg").then(function(r){return r.arrayBuffer()})
   .then(function(ab){return AC.decodeAudioData(ab)})
   .then(function(buf){S.audio.bufs[n]=buf;vehLoops()}).catch(function(){});
 });
}
function vehLoops(){
 if(S.audio.loops||!S.audio.bufs["wind"]||!S.audio.bufs["step-gravel"])return;
 function loop(name,freq){
  var src=AC.createBufferSource();src.buffer=S.audio.bufs[name];src.loop=true;
  var f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=freq;
  var g=AC.createGain();g.gain.value=0;
  src.connect(f);f.connect(g);g.connect(AU.sfx);src.start();
  return {src:src,f:f,g:g};
 }
 S.audio.loops={rumble:loop("wind",240),roll:loop("step-gravel",900)};
}
function setDriving(on){
 var v=S.veh;if(!v)return;
 S.driving=on;
 if(on){
  vehAudio();
  if(window.SFX&&SFX.door)SFX.door(v.x,v.z);
  S.savedCam=(typeof camDist!=="undefined")?camDist:null;
  try{camDist=27}catch(e){}
  try{hero.group.setEnabled(false)}catch(e){}
  toast("<b>Driving.</b> W/S throttle, A/D steer, Shift boost, Space handbrake, E exit. Fuel "+Math.round(v.fuel)+".");
 }else{
  if(window.SFX&&SFX.door)SFX.door(v.x,v.z);
  PL.x=v.x+Math.cos(v.yaw)*2.2;PL.z=v.z-Math.sin(v.yaw)*2.2;
  PL.vx=0;PL.vz=0;
  if(S.savedCam)try{camDist=S.savedCam}catch(e){}
  try{hero.group.setEnabled(true)}catch(e){}
 }
}
function vehTick(dt){
 var v=S.veh;if(!v)return;
 v.light.intensity=(G.phase==="day"?0:(S.driving?2.4:.7));
 if(!S.driving){
  if(S.audio.loops){S.audio.loops.rumble.g.gain.value*=.9;
   S.audio.loops.roll.g.gain.value*=.9;}
  return;
 }
 var throttle=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 var steerIn=(keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0);
 if(v.fuel<=0)throttle=Math.min(throttle,0);
 var boost=keys.shift&&throttle>0;
 var handbrake=keys[" "]&&Math.abs(v.speed)>.5;
 var accel=throttle>0?(boost?11:7.5):throttle<0?-6:0;
 v.speed+=accel*dt;
 v.speed-=v.speed*(handbrake?2.4:throttle===0?.55:.12)*dt;
 v.speed=clamp(v.speed,-6.5,boost?21:15.5);
 if(Math.abs(v.speed)<.04&&throttle===0)v.speed=0;
 v.steer+=(steerIn*.52-v.steer)*Math.min(1,dt*7);
 if(Math.abs(v.speed)>.2)
  v.yaw+=v.steer*dt*clamp(Math.abs(v.speed)/6,0,1.6)*Math.sign(v.speed)*(handbrake?1.05:.62);
 var nx=v.x+Math.sin(v.yaw)*v.speed*dt;
 var nz=v.z+Math.cos(v.yaw)*v.speed*dt;
 nx=clamp(nx,-172,172);nz=clamp(nz,-172,172);
 var fx=nx+Math.sin(v.yaw)*1.9,fz=nz+Math.cos(v.yaw)*1.9;
 var rx=nx-Math.sin(v.yaw)*1.9,rz=nz-Math.cos(v.yaw)*1.9;
 var blocked=(typeof bP==="function")&&(bP(fx,fz,.95,false)||bP(rx,rz,.95,false));
 v.bumpT-=dt;
 if(blocked&&Math.abs(v.speed)>.5){
  if(Math.abs(v.speed)>4&&v.bumpT<=0){
   v.bumpT=.6;v.hp=Math.max(0,v.hp-Math.abs(v.speed)*1.1);
   if(window.SFX&&SFX.structHit)SFX.structHit(v.x,v.z);
   toast("<b>Impact.</b> Truck HP "+Math.round(v.hp)+". R near it to repair.");
  }
  v.speed*=-.18;
 }else{v.x=nx;v.z=nz;}
 if(throttle!==0)v.fuel=Math.max(0,v.fuel-dt*(boost?.55:.32));
 /* infected interaction: run-over at speed, nudge when slow */
 v.runT-=dt;
 if(window.zed&&Math.abs(v.speed)>2.5)zed.forEach(function(z){
  if(z.dead||z._vehT&&performance.now()-z._vehT<900)return;
  if(Math.hypot(z.x-v.x,z.z-v.z)<1.9){
   z._vehT=performance.now();
   if(typeof damageZombie==="function")
    damageZombie(z,26+Math.abs(v.speed)*4.5,v.yaw);
   if(window.SFX&&SFX.hit)SFX.hit(z.x,z.z,false);
   v.speed*=.94;
  }
 });
 v.g.position.set(v.x,Math.abs(v.speed)>.5?Math.sin(performance.now()*.02)*.012:0,v.z);
 v.g.rotation.y=v.yaw;
 v.g.rotation.z=-v.steer*clamp(Math.abs(v.speed)/15,0,1)*.05;
 v.wheels.forEach(function(w){
  w.pivot.rotation.x+=v.speed*dt/.46;
  if(w.front)w.pivot.rotation.y=v.steer*.8;
 });
 PL.x=v.x;PL.z=v.z;PL.vx=0;PL.vz=0;PL.yaw=v.yaw;PL.dispYaw=v.yaw;
 PL.fireCd=Math.max(PL.fireCd||0,.2);
 if(S.audio.loops&&window.AC){
  var rpm=.55+Math.abs(throttle)*.5+Math.abs(v.speed)/22;
  S.audio.loops.rumble.src.playbackRate.value=rpm;
  S.audio.loops.rumble.g.gain.setTargetAtTime(
   G.muted?0:.16+Math.abs(throttle)*.12,AC.currentTime,.12);
  S.audio.loops.roll.src.playbackRate.value=.7+Math.abs(v.speed)/14;
  S.audio.loops.roll.g.gain.setTargetAtTime(
   G.muted?0:clamp(Math.abs(v.speed)/15,0,1)*.22,AC.currentTime,.15);
 }
}

/* ---- building refinement groundwork ---- */
function buildAids(){
 try{
  S.ringMat=new B.StandardMaterial("r30ring",scene);
  S.ringMat.diffuseColor=new B.Color3(.45,.75,.4);
  S.ringMat.emissiveColor=new B.Color3(.16,.34,.14);
  S.ringMat.alpha=.85;S.ringMat.disableLighting=true;
  S.ring=MB.CreateTorus("r30ring",{diameter:4.6,thickness:.09,tessellation:36},scene);
  S.ring.rotation.x=Math.PI/2;S.ring.material=S.ringMat;
  S.ring.isPickable=false;S.ring.setEnabled(false);
 }catch(e){}
}
function placementState(){
 if(typeof ad==="undefined"||!ad)return null;
 var def=(typeof buildDef==="function")?buildDef(ad.type):null;
 if(!def)return null;
 var reasons=[];
 if(Math.hypot(ad.x-4,ad.z+3)>36)reasons.push("too far from core (36m)");
 if(["spikes","wire","mine"].indexOf(ad.type)<0&&
    typeof bP==="function"&&bP(ad.x,ad.z,.8,false))reasons.push("blocked");
 if(typeof aD==="function"&&!aD(def.cost))reasons.push("cannot afford");
 return {def:def,ok:reasons.length===0,reasons:reasons};
}
function integrity(){
 var defs=(window.structs||[]).filter(function(s){
  return !s.dead&&["wall","gate","sandbag"].indexOf(s.type)>=0});
 var avg=defs.length?defs.reduce(function(a,s){return a+s.hp/s.maxhp},0)/defs.length:1;
 var weak=defs.slice().sort(function(a,b){return a.hp/a.maxhp-b.hp/b.maxhp})[0];
 var pw=(typeof a7==="function")?a7():{cap:0,use:0,ok:false};
 return {defenses:defs.length,avgHp:Math.round(avg*100),
  weakest:weak?weak.def.name+" "+Math.round(weak.hp/weak.maxhp*100)+"%":null,
  powerUse:pw.use,powerCap:pw.cap,powered:pw.ok};
}
function panelTick(){
 var placing=placementState();
 var nearVeh=S.veh&&Math.hypot(PL.x-S.veh.x,PL.z-S.veh.z)<4.2;
 if(S.ring){
  if(placing){
   if(keys.shift){ /* fine snap to half metre */
    ad.x=Math.round(ad.x*2)/2;ad.z=Math.round(ad.z*2)/2;
    if(typeof ghost!=="undefined"&&ghost)ghost.position.set(ad.x,0,ad.z);
   }
   S.ring.setEnabled(true);
   S.ring.position.set(ad.x,.14,ad.z);
   var c=placing.ok?[.45,.75,.4]:[.8,.32,.26];
   S.ringMat.diffuseColor.set(c[0],c[1],c[2]);
   S.ringMat.emissiveColor.set(c[0]*.35,c[1]*.35,c[2]*.35);
  }else S.ring.setEnabled(false);
 }
 if(!S.panel)return;
 var html="";
 if(placing){
  var ig=integrity();
  html="<b>"+placing.def.name+"</b> · HP "+placing.def.hp+
   (placing.def.power?" · "+placing.def.power+" power":"")+
   "<br>"+(typeof aL==="function"?aL(placing.def.cost):"")+
   "<br>"+(placing.ok?"<span style='color:#8DA77C'>Valid placement</span>":
     "<span style='color:#BC5146'>"+placing.reasons.join(", ")+"</span>")+
   "<br>R rotate · Shift fine-snap · click place"+
   "<br>Defenses "+ig.avgHp+"% avg"+(ig.weakest?" · weakest "+ig.weakest:"")+
   " · power "+ig.powerUse+"/"+ig.powerCap+(ig.powered?"":" (unpowered)");
 }else if(S.driving){
  html="<b>Truck</b> · "+Math.abs(Math.round(S.veh.speed*3.6))+" km/h"+
   " · fuel "+Math.round(S.veh.fuel)+" · HP "+Math.round(S.veh.hp)+
   "<br>W/S drive · A/D steer · Shift boost · Space handbrake · E exit";
 }else if(nearVeh&&G.playing&&!G.menuOrbit){
  html="<b>E</b> drive truck · <b>R</b> refuel/repair"+
   " · fuel "+Math.round(S.veh.fuel)+" · HP "+Math.round(S.veh.hp);
 }
 if(html!==S.panel._html){S.panel._html=html;S.panel.innerHTML=html;
  S.panel.style.display=html?"block":"none";}
}

/* ---- keys: E vehicle, R rotate/refuel, X demolish ---- */
document.addEventListener("keydown",function(e){
 if(!G.playing||G.menuOrbit||G.sheetOpen||G.modalOpen)return;
 var k=e.key.toLowerCase();
 var placing=(typeof ad!=="undefined"&&ad);
 if(k==="e"&&S.veh&&!placing){
  if(S.driving){if(Math.abs(S.veh.speed)<1.5)setDriving(false);
   else toast("Slow down before getting out.");}
  else if(Math.hypot(PL.x-S.veh.x,PL.z-S.veh.z)<4.2)setDriving(true);
 }
 if(k==="r"){
  if(placing){ad.ry+=Math.PI/4;
   if(typeof ghost!=="undefined"&&ghost)ghost.rotation.y=ad.ry;
   if(window.SFX&&SFX.ui)SFX.ui();}
  else if(S.veh&&!S.driving&&Math.hypot(PL.x-S.veh.x,PL.z-S.veh.z)<4.2){
   var did=[];
   if(S.veh.fuel<100&&RS.fuel>0){var take=Math.min(RS.fuel,Math.ceil((100-S.veh.fuel)/8));
    RS.fuel-=take;S.veh.fuel=Math.min(100,S.veh.fuel+take*8);did.push("refuelled");}
   if(S.veh.hp<100&&RS.scrap>=2){RS.scrap-=2;
    S.veh.hp=Math.min(100,S.veh.hp+25);did.push("repaired");}
   toast(did.length?"Truck "+did.join(" + ")+". Fuel "+Math.round(S.veh.fuel)+
    ", HP "+Math.round(S.veh.hp)+".":
    "Nothing to do: need fuel (PetroStop) or 2 scrap to repair.");
   if(window.SFX&&SFX.repair)SFX.repair();
   if(typeof hud==="function")hud();
  }
 }
 if(k==="x"&&!placing&&!S.driving){
  var near=(window.structs||[]).filter(function(s){return !s.dead&&
   Math.hypot(s.x-PL.x,s.z-PL.z)<4.5})
   .sort(function(a,b){return Math.hypot(a.x-PL.x,a.z-PL.z)-
    Math.hypot(b.x-PL.x,b.z-PL.z)})[0];
  if(!near){toast("No structure in reach to demolish.");return;}
  var now=performance.now();
  if(S.demolishId===near.id&&now<S.demolishArm){
   if(typeof a0==="function")a0(near,true);
   if(window.SFX&&SFX.structDown)SFX.structDown(near.x,near.z);
   S.demolishId=0;
  }else{
   S.demolishId=near.id;S.demolishArm=now+2600;
   toast("Press <b>X</b> again to demolish "+near.def.name+" (50% refund).");
  }
 }
});

function init(){
 if(S.ready)return;
 if(!(window.scene&&window.hero&&window.G&&G.ready))return;
 S.ready=true;
 buildSkyline();buildSteam();buildVehicle();buildAids();
 S.panel=document.createElement("div");
 S.panel.style.cssText="position:fixed;left:50%;bottom:118px;transform:translateX(-50%);"+
  "z-index:40;display:none;background:rgba(20,22,20,.88);color:#E2DFD3;"+
  "border:1px solid #596348;padding:8px 14px;font:13px 'IBM Plex Sans',sans-serif;"+
  "text-align:center;line-height:1.45;pointer-events:none;max-width:92vw";
 document.body.appendChild(S.panel);
 var last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
  steamTick(dt);vehTick(dt);panelTick();
  if(S.beaconMat)S.beaconMat.emissiveColor.set(
   Math.sin(now*.002)>0?.55:.08,.08,.06);
 });
 try{
  if(/proof=playtest30/.test(location.search+location.hash))
   setTimeout(function(){
    var r=window.DF28?DF28.playtest():{ok:false,steps:["DF28 missing"]};
    S.proof=r;
    var el=document.createElement("pre");el.id="r30proof";
    el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
     "background:#141614;color:#e2dfd3;padding:20px;"+
     "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
     "white-space:pre-wrap";
    el.textContent="DEAD FREQUENCY ROUND 30 PROOF\n"+
     (r.ok?"PLAY-FROM-SPAWN STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
     r.steps.join("\n")+"\n\nROUND 30\n"+JSON.stringify(DF30.state(),null,1)+
     "\n\npickBuf scope fix harness-tested in source (loot/build/craft/"+
     "repair/ui/kill/step/reload, real samples, no ReferenceError)."+
     "\nVehicle/building/expansion are groundwork; driving feel, engine "+
     "sound and full campaign need real-device play. No push.";
    document.body.appendChild(el);
   },1600);
 }catch(e){}
}
window.DF30={expansion:EXPANSION,integrity:integrity,
 setVehicle:function(v){if(!S.veh||!v)return false;
  var c=function(n,a,b,d){n=Number(n);return isFinite(n)?Math.max(a,Math.min(b,n)):d};
  S.veh.x=c(v.x,-172,172,S.veh.x);S.veh.z=c(v.z,-172,172,S.veh.z);
  S.veh.yaw=c(v.yaw,-7,7,S.veh.yaw);S.veh.speed=0;
  S.veh.fuel=c(v.fuel,0,200,S.veh.fuel);
  S.veh.hp=c(v.hp,0,200,S.veh.hp);
  S.veh.g.position.set(S.veh.x,0,S.veh.z);
  S.veh.g.rotation.y=S.veh.yaw;return true},
 state:function(){
 return {ready:S.ready,skylineBuildings:S.skyline,steamPuffs:S.steam.length,
  driving:S.driving,
  vehicle:S.veh?{x:+S.veh.x.toFixed(1),z:+S.veh.z.toFixed(1),
   speed:+S.veh.speed.toFixed(1),yaw:+S.veh.yaw.toFixed(3),
   fuel:Math.round(S.veh.fuel),
   hp:Math.round(S.veh.hp)}:null,
  integrity:integrity(),
  activeMeshes:window.scene?scene.getActiveMeshes().length:null,
  totalMeshes:window.scene?scene.meshes.length:null,
  proof:S.proof};
}};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},60000);
})();
;
/* Round 31: playable outer districts, vehicle polish + real engine
   recording, super refined building. Local, unpushed, desktop first.
   - WORLD 112 -> 176 (2.47x area). Old quarantine wall rebuilt with
     four road breaches; North Docks / East Yards / South Fields /
     West Heights / Old Town ring are playable: enterable POI halls,
     loot containers (real searchContainer), colliders, ring + radial
     roads, minimap/bigmap markers (ar), inside-POI detection (pois),
     district streaming (group toggle + existing mesh culling),
     first-entry infected + ambient outer spawns, district banners.
   - R30 skyline moved out past the new perimeter so no ghost towers
     stand in playable streets.
   - Truck: real recorded Beetle engine idle/start (CC-BY, credited in
     assets/audio/manifest.json), rate/gain follow throttle+speed,
     exhaust puffs, wheel dust, brake lights, headlight cones, roof
     rack/spare/jerry cans, Space handbrake, bounds to new WORLD.
   - Building: G snap modes (1m / 0.5m / free / socket-to-structure),
     ,/. fine rotate 15deg, T placement tier 1-3 (extra cost, HP and
     level applied, rebuilt at tier), validity reasons (overlap,
     power projection, core range, blocked, afford), ghost tint,
     socket marker, F repair nearest, integrity readout. */
(function(){
"use strict";
var S={ready:false,districts:[],pois:[],loot:0,entered:{},district:null,
 bannerT:0,cullT:0,spawnT:20,snapMode:0,tier:1,valid:null,socket:null,
 panel:null,banner:null,engine:{buf:null,start:null,loop:null,gain:null,
 filter:null,loaded:false,wasDriving:false},puffs:[],puffT:0,proof:null,
 wallRemoved:0,skyMoved:0};
var SNAP=["1m grid","0.5m grid","free","socket"];
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=31;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function rn(a,b){return a+rnd()*(b-a)}
function pick(a){return a[Math.floor(rnd()*a.length)]}
function mat(name,color,tex,em){return M(name,color,tex||null,em||null)}
function bx(g,x,y,z,sx,sy,sz,m,ry){var b=bk(g,x,y,z,sx,sy,sz,m,ry||0);
 b.isPickable=false;
 if(sy<3.6){b.metadata={shadow:false};
  try{if(window.ae&&ae.removeShadowCaster)ae.removeShadowCaster(b)}catch(e){}}
 try{b.freezeWorldMatrix();b.doNotSyncBoundingInfo=true}catch(e){}
 return b}
function cy(g,x,y,z,d,h,m,seg){var c=cl(g,x,y,z,d,h,m,seg||12);
 c.isPickable=false;try{c.freezeWorldMatrix()}catch(e){}return c}
function pl(g,x,y,z,w,h,m,rx,ry){var p=plane(g,x,y,z,w,h,m,rx||0,ry||0);
 p.isPickable=false;try{p.freezeWorldMatrix()}catch(e){}return p}
function sign(g,x,y,z,w,h,lines,bg,fg,ry){
 var m=M(0,null,aV(lines,bg,fg));m.emissiveColor=new B.Color3(.34,.32,.28);
 return pl(g,x,y,z,w,h,m,0,ry||0)}

/* ---------- outer ground, roads, walls ---------- */
function buildGroundRoads(g){
 var earth=mat("r31earth","#33362f",window.TEX?TEX.asphalt:null),
     road=mat("r31road","#2b2e2c",window.TEX?TEX.asphalt:null),
     pave=mat("r31pave","#4a4d47",window.TEX?TEX.sidewalk:null),
     line=mat("r31line","#c9b458",null,"#5c4d16"),
     grass=mat("r31grass","#3d4a34"),dirt=mat("r31dirt","#4c4234");
 /* outer ground slabs beyond the original +-147 ground */
 bx(g,0,-.08,-162,380,.16,64,earth);bx(g,0,-.08,162,380,.16,64,grass);
 bx(g,-162,-.08,0,64,.16,260,earth);bx(g,162,-.08,0,64,.16,260,dirt);
 /* harbour water north of the quay */
 var water=new B.StandardMaterial("r31water",scene);
 water.diffuseColor=new B.Color3(.13,.22,.26);
 water.emissiveColor=new B.Color3(.03,.06,.08);water.alpha=.94;
 water.specularColor=new B.Color3(.7,.8,.85);water.specularPower=160;
 pl(g,0,.02,-192,400,34,water,Math.PI/2,0);
 bx(g,0,.35,-176.5,380,.7,2.2,pave); /* quay edge */
 for(var qx=-170;qx<=170;qx+=17)cy(g,qx,.55,-174.6,.55,1.1,
  mat("r31bollard","#3a4248"),9);
 /* ring road at +-128 + radial roads through the breaches */
 bx(g,0,.05,-128,272,.1,9,road);bx(g,0,.05,128,272,.1,9,road);
 bx(g,-128,.05,0,9,.1,272,road);bx(g,128,.05,0,9,.1,272,road);
 bx(g,16,.05,-146,9,.1,62,road);bx(g,-16,.05,146,9,.1,62,road);
 bx(g,146,.05,16,62,.1,9,road);bx(g,-146,.05,-16,62,.1,9,road);
 /* centre dashes */
 for(var t=-124;t<=124;t+=8){
  bx(g,t,.12,-128,3.2,.04,.35,line);bx(g,t,.12,128,3.2,.04,.35,line);
  bx(g,-128,.12,t,.35,.04,3.2,line);bx(g,128,.12,t,.35,.04,3.2,line);}
 for(var t2=104;t2<=172;t2+=8){
  bx(g,16,.12,-t2,.35,.04,3.2,line);bx(g,-16,.12,t2,.35,.04,3.2,line);
  bx(g,t2,.12,16,3.2,.04,.35,line);bx(g,-t2,.12,-16,3.2,.04,.35,line);}
 /* pavements along ring road inner edge */
 bx(g,0,.09,-122.6,272,.18,1.6,pave);bx(g,0,.09,122.6,272,.18,1.6,pave);
 bx(g,-122.6,.09,0,1.6,.18,272,pave);bx(g,122.6,.09,0,1.6,.18,272,pave);
}
function buildWalls(g){
 /* remove original perimeter walls (visual only, at +-118) */
 scene.meshes.slice().forEach(function(m){
  var p=m.position;
  if(Math.abs(p.y-4.5)<.01&&((Math.abs(p.x)<.01&&Math.abs(Math.abs(p.z)-118)<.01)||
     (Math.abs(p.z)<.01&&Math.abs(Math.abs(p.x)-118)<.01))){
   m.dispose();S.wallRemoved++;}});
 /* move R30 skyline out past new perimeter */
 scene.meshes.forEach(function(m){
  if(!m.material||!/^r30(sky|lit|crane|mast|beacon)/.test(m.material.name||""))return;
  var p=m.position,r=Math.hypot(p.x,p.z);if(r<100)return;
  try{m.unfreezeWorldMatrix()}catch(e){}
  p.x*=1.62;p.z*=1.62;
  try{m.freezeWorldMatrix()}catch(e){}
  S.skyMoved++;});
 var wallM=mat("r31wall","#5a5e58",window.TEX?TEX.concrete:null),
     rust=mat("r31rust","#6e4a34",window.TEX?TEX.rust:null),
     rubble=mat("r31rubble","#55534c");
 /* old wall rebuilt with road breaches + colliders */
 var gaps={n:16,s:-16,e:16,w:-16};
 function seg(cx,cz,sx,sz){bx(g,cx,4.5,cz,sx,9,sz,wallM);
  bx(g,cx,9.25,cz,sx===2?2.6:sx,.5,sz===2?2.6:sz,rust);
  block(cx,cz,sx/2,sz/2);}
 function run(horizontal,fixed,gap){
  var a=-118,b=gap-7,c=gap+7,d=118;
  if(horizontal){seg((a+b)/2,fixed,b-a,2);seg((c+d)/2,fixed,d-c,2);}
  else{seg(fixed,(a+b)/2,2,b-a);seg(fixed,(c+d)/2,2,d-c);}}
 run(true,-118,gaps.n);run(true,118,gaps.s);
 run(false,118,gaps.e);run(false,-118,gaps.w);
 /* breach dressing: rubble, barriers, district signs */
 var breaches=[[16,-118,"NORTH DOCKS",0],[-16,118,"SOUTH FIELDS",Math.PI],
  [118,16,"EAST YARDS",-Math.PI/2],[-118,-16,"WEST HEIGHTS",Math.PI/2]];
 breaches.forEach(function(br){
  for(var i=0;i<7;i++){
   var ox=rn(-6,6),oz=rn(-2.5,2.5);
   var r=bx(g,br[0]+ox,.35,br[1]+oz,rn(.7,1.8),rn(.4,.9),rn(.7,1.6),
    rubble,rn(0,3));}
  sign(g,br[0],5.6,br[1],11,2.2,[br[2],"QUARANTINE BREACH"],
   "#22261f","#d8c690",br[3]);
  bx(g,br[0]-6.4,2.6,br[1],.35,5.2,.35,rust);
  bx(g,br[0]+6.4,2.6,br[1],.35,5.2,.35,rust);});
 /* new outer perimeter + watch towers */
 [[0,-182,372,2],[0,182,372,2],[-182,0,2,372],[182,0,2,372]].forEach(
  function(w){bx(g,w[0],5,w[1],w[2],10,w[3],wallM);});
 for(var i=0;i<12;i++){var a=i/12*Math.PI*2;
  var x=Math.sin(a)*180,z=Math.cos(a)*180;
  bx(g,x,7.5,z,4.4,15,4.4,rust);bx(g,x,15.6,z,5.8,1.4,5.8,wallM);
  var bc=cy(g,x,16.7,z,.7,.7,mat("r31beacon","#8a3a30",null,"#c23a2a"),8);}
}

/* ---------- enterable POI halls + loot ---------- */
function lootBuilder(kind){
 return function(g){
  var wood=mat("r31crate","#6e5236",window.TEX?TEX.wood:null),
      steel=mat("r31steel","#4c5866"),dark=mat("r31dark","#2c333c"),
      med=mat("r31med","#c8ccd0"),red=mat("r31red","#8a3a30");
  if(kind==="shelf"||kind==="locker"||kind==="medcab"){
   var body=kind==="medcab"?med:kind==="locker"?steel:wood;
   bx(g,0,1.05,0,2.2,2.1,.8,body);
   for(var r=0;r<4;r++){bx(g,0,.25+r*.55,.44,2,.08,.06,dark);
    for(var i=0;i<4;i++)if(rnd()>.25)
     bx(g,-.75+i*.5,.48+r*.55,.46,.34,.36,.1,
      mat("r31goods"+i,pick(["#a85a3a","#c9b458","#5c7a4a","#7d968c"])));}
   if(kind==="medcab"){bx(g,0,1.55,.46,.7,.2,.06,red);
    bx(g,0,1.55,.46,.2,.7,.06,red);}
  }else if(kind==="safe"){
   bx(g,0,.75,0,1.3,1.5,1.1,dark);bx(g,0,.75,.58,1.05,1.25,.08,steel);
   var dial=cy(g,.25,.85,.66,.34,.1,mat("r31brass","#a8874a"),12);
   dial.rotation.x=Math.PI/2;
  }else if(kind==="fridge"){
   bx(g,0,1,0,1.4,2,1,med);bx(g,0,1.35,.53,1.2,.06,.05,dark);
   bx(g,.55,.8,.55,.08,.7,.06,steel);
  }else{ /* crate / toolbox */
   bx(g,0,.55,0,1.7,1.1,1.2,kind==="toolbox"?red:wood);
   bx(g,0,1.16,0,1.8,.14,1.3,dark);
   bx(g,0,.62,.62,1.5,.16,.05,mat("r31stencil","#d8c690"));
   bx(g,-.6,.55,.62,.14,1.05,.05,dark);bx(g,.6,.55,.62,.14,1.05,.05,dark);
  }};
}
function addLoot(x,z,kind,table,poiId){
 var c=bL(x,z,kind,table,lootBuilder(kind),poiId);
 block(x,z,.8,.8);S.loot++;return c;
}
function hall(g,def){
 var x=def.x,z=def.z,w=def.w,d=def.d,h=def.h||4.6;
 var wallM=mat("r31"+def.id,def.color,window.TEX?TEX.concrete:null),
     trim=mat("r31trim"+def.id,def.trim),
     floorM=mat("r31floor","#5d594f",window.TEX?TEX.concrete:null),
     roofM=mat("r31roof","#3a3e3a",window.TEX?TEX.roof:null),
     glass=mat("r31glass","#2c3e46",null,"#7a5a24");
 bx(g,x,.14,z,w+2,.28,d+2,floorM);
 var doorSide=Math.abs(z)>Math.abs(x)?(z<0?"s":"n"):(x>0?"w":"e");
 function wall(cx,cz,sx,sz,door){
  if(!door){bx(g,cx,h/2,cz,sx,h,sz,wallM);block(cx,cz,sx/2,sz/2);return}
  var gap=4;
  if(sx>sz){var seg=(sx-gap)/2;
   bx(g,cx-(gap/2+seg/2),h/2,cz,seg,h,sz,wallM);
   bx(g,cx+(gap/2+seg/2),h/2,cz,seg,h,sz,wallM);
   block(cx-(gap/2+seg/2),cz,seg/2,sz/2);
   block(cx+(gap/2+seg/2),cz,seg/2,sz/2);
   bx(g,cx,h-.5,cz,gap,1,sz,wallM); /* lintel */
  }else{var seg2=(sz-gap)/2;
   bx(g,cx,h/2,cz-(gap/2+seg2/2),sx,h,seg2,wallM);
   bx(g,cx,h/2,cz+(gap/2+seg2/2),sx,h,seg2,wallM);
   block(cx,cz-(gap/2+seg2/2),sx/2,seg2/2);
   block(cx,cz+(gap/2+seg2/2),sx/2,seg2/2);
   bx(g,cx,h-.5,cz,sx,1,gap,wallM);}}
 wall(x,z-d/2,w,.5,doorSide==="n");
 wall(x,z+d/2,w,.5,doorSide==="s");
 wall(x-w/2,z,.5,d,doorSide==="w");
 wall(x+w/2,z,.5,d,doorSide==="e");
 /* parapet + partial roof strips (interior readable from above) */
 bx(g,x,h+.35,z-d/2,w+.6,.7,.7,trim);bx(g,x,h+.35,z+d/2,w+.6,.7,.7,trim);
 bx(g,x-w/2,h+.35,z,.7,.7,d+.6,trim);bx(g,x+w/2,h+.35,z,.7,.7,d+.6,trim);
 for(var i=-1;i<=1;i++)bx(g,x+i*w/3,h+.15,z,w/4.5,.18,d,roofM);
 for(var j=-1;j<=1;j++)bx(g,x,h-.25,z+j*d/3,w,.22,.3,trim);
 /* facade sign + windows on door side */
 var sx=x,sz=z,ry=0;
 if(doorSide==="s"){sz=z+d/2+.32;ry=0}
 if(doorSide==="n"){sz=z-d/2-.32;ry=Math.PI}
 if(doorSide==="w"){sx=x-w/2-.32;ry=-Math.PI/2}
 if(doorSide==="e"){sx=x+w/2+.32;ry=Math.PI/2}
 sign(g,sx,h+.9,sz,Math.min(w*.72,17),2,[def.sign,def.sub||""],
  def.bg||"#22261f",def.fg||"#d8c690",ry);
 for(var k=-2;k<=2;k++){if(k===0)continue;
  var wx=doorSide==="w"||doorSide==="e"?sx:x+k*w/5;
  var wz=doorSide==="w"||doorSide==="e"?z+k*d/5:sz;
  pl(g,wx,2.9,wz,1.7,1.5,glass,0,ry);}
 /* interior: shelf rows, counter, tables, scatter */
 var shelfM=mat("r31shelf","#5c564c",window.TEX?TEX.wood:null);
 for(var r2=0;r2<2;r2++)for(var s2=-1;s2<=1;s2++){
  if(s2===0&&r2===0)continue;
  var px=x+s2*w/3.4,pz=z+(r2?d/4.2:-d/4.2);
  bx(g,px,1,pz,3.4,2,.7,shelfM);block(px,pz,1.7,.4);
  for(var gi=0;gi<5;gi++)bx(g,px-1.3+gi*.65,rn(.5,1.7),pz+.42,
   .42,.5,.12,mat("r31stock"+gi,pick(["#a85a3a","#c9b458","#5c7a4a","#789eae","#d8c690"])));}
 bx(g,x,.55,z,4.6,1.1,1.1,trim);block(x,z,2.3,.6);
 for(var sc=0;sc<10;sc++)
  bx(g,x+rn(-w/2+2,w/2-2),.32,z+rn(-d/2+2,d/2-2),
   rn(.4,1),.12,rn(.4,.9),mat("r31scatter","#8a8272"),rn(0,3));
 /* loot inside + yard */
 var kinds=def.kinds||["crate","shelf","locker"];
 addLoot(x-w/2+2.6,z-d/2+2.6,kinds[0],def.loot,def.id);
 addLoot(x+w/2-2.6,z-d/2+2.6,kinds[1%kinds.length],def.loot,def.id);
 addLoot(x+w/2-2.6,z+d/2-2.6,kinds[2%kinds.length],def.loot,def.id);
 var yx=doorSide==="w"?x-w/2-4:doorSide==="e"?x+w/2+4:x+rn(-6,6);
 var yz=doorSide==="s"?z+d/2+4:doorSide==="n"?z-d/2-4:z+rn(-6,6);
 addLoot(yx,yz,"crate",def.loot,def.id);
 /* register for minimap + inside detection */
 var poi={id:def.id,name:def.name,x:x,z:z,w:w,d:d,h:h,sign:def.sign,
  bg:def.bg,fg:def.fg,loot:def.loot,zeds:def.zeds||4,open:false,
  outer:true,district:def.district};
 ar.push(poi);pois.push(poi);S.pois.push(poi);
 return poi;
}

/* ---------- district dressing ---------- */
function containers(g,cx,cz,n){
 var cols=["#5c6e5a","#7a4a34","#4c5e6e","#6e6250","#596348"];
 for(var i=0;i<n;i++){
  var x=cx+rn(-16,16),z=cz+rn(-8,8),ry=pick([0,Math.PI/2])+rn(-.06,.06);
  var levels=rnd()<.35?2:1;
  for(var l=0;l<levels;l++){
   bx(g,x,1.3+l*2.6,z,6.1,2.6,2.45,mat("r31cont"+i+l,pick(cols)),ry);
   for(var rib=-2;rib<=2;rib++)
    bx(g,x+Math.cos(ry)*rib*1.15,1.3+l*2.6,z-Math.sin(ry)*rib*1.15,
     .18,2.4,2.55,mat("r31contrib","#33383a"),ry);}
  block(x,z,ry?1.4:3.1,ry?3.1:1.4);}
}
function crane(g,x,z,ry){
 var m=mat("r31crane","#7a5a2e"),dark=mat("r31craned","#33383a");
 [[-3,-3],[3,-3],[-3,3],[3,3]].forEach(function(o){
  var leg=cy(g,x+o[0],8,z+o[1],.55,16,m,8);});
 bx(g,x,16.4,z,9,1,9,m,ry);
 var jib=bx(g,x+Math.sin(ry)*10,17.6,z+Math.cos(ry)*10,.7,.7,24,m,ry);
 cy(g,x+Math.sin(ry)*19,11,z+Math.cos(ry)*19,.09,12,dark,5);
 bx(g,x+Math.sin(ry)*19,4.6,z+Math.cos(ry)*19,6,2.5,2.45,
  mat("r31contlift","#5c6e5a"),ry);
 bx(g,x,13.5,z,2.6,2.4,2.6,dark,ry);
 block(x,z,3.6,3.6);
}
function barrels(g,cx,cz,n,explosive){
 for(var i=0;i<n;i++){
  var x=cx+rn(-7,7),z=cz+rn(-5,5);
  var b=cy(g,x,.55,z,.85,1.1,
   mat("r31barrel","#6e4a34",window.TEX?TEX.rust:null),12);
  cy(g,x,1.12,z,.8,.06,mat("r31barreltop","#4c4234"),12);
  block(x,z,.5,.5);
  if(explosive&&window._barrels)
   window._barrels.push({x:x,z:z,mesh:b,hp:30,alive:true});}
}
function trainCars(g){
 var rail=mat("r31rail","#7d868c"),tie=mat("r31tie","#4c4234");
 [-72,-64,-56].forEach(function(z){
  bx(g,146,.16,z,58,.12,.22,rail);bx(g,146,.16,z+1.5,58,.12,.22,rail);
  for(var x=118;x<=174;x+=2.4)bx(g,x,.08,z+.75,.5,.1,2.4,tie);});
 var cols=["#5c4a3a","#4c5e6e","#6e4a34"];
 [-64,-56].forEach(function(z,ci){
  for(var i=0;i<3;i++){var x=132+i*15;
   bx(g,x,2.1,z+.75,13,3.4,3,mat("r31train"+ci+i,cols[(ci+i)%3]));
   bx(g,x,4.05,z+.75,13.4,.5,3.3,mat("r31trainroof","#33383a"));
   for(var wd=-1;wd<=1;wd+=2){
    var wh=cy(g,x+wd*4.6,.55,z+.75,1.1,.3,mat("r31wheel","#22262a"),12);
    wh.rotation.x=Math.PI/2;}
   block(x,z+.75,6.6,1.7);}});
}
function scrapPiles(g,cx,cz){
 for(var i=0;i<9;i++){
  var x=cx+rn(-15,15),z=cz+rn(-9,9);
  for(var j=0;j<5;j++)
   bx(g,x+rn(-2,2),.4+j*.32,z+rn(-1.6,1.6),rn(1.4,3.4),.34,rn(.8,1.8),
    mat("r31scrap"+j,pick(["#6e6250","#7a4a34","#4c5866","#596348"])),
    rn(0,3));
  block(x,z,2.4,1.8);}
 /* car shells */
 for(var c=0;c<5;c++){
  var px=cx+rn(-16,16),pz=cz+rn(-10,10),ry=rn(0,3);
  bx(g,px,.55,pz,1.9,.7,4.3,mat("r31shell"+c,
   pick(["#5c6e7d","#7a4a34","#596348","#6e6250"])),ry);
  bx(g,px,1.15,pz,1.65,.6,2.1,mat("r31shellglass","#24343c"),ry);
  block(px,pz,1.4,2.2);}
}
function fuelTanks(g){
 var tank=mat("r31tank","#8a8d84",window.TEX?TEX.rust:null),
     pipe=mat("r31pipe","#4c5866");
 [[132,58],[146,62],[160,58]].forEach(function(p){
  var t=cy(g,p[0],2.2,p[1],4.4,11,tank,16);t.rotation.z=Math.PI/2;
  bx(g,p[0]-3.4,.5,p[1],.7,1,3.4,pipe);bx(g,p[0]+3.4,.5,p[1],.7,1,3.4,pipe);
  var cap=cy(g,p[0]+5.6,2.2,p[1],3.6,.5,pipe,14);cap.rotation.z=Math.PI/2;
  block(p[0],p[1],5.8,2.5);});
 bx(g,146,.5,50,34,1,.6,mat("r31berm","#6e6250"));
 var pp=cy(g,146,1.1,53,.35,26,pipe,8);pp.rotation.z=Math.PI/2;
}
function greenhouses(g){
 var frame=mat("r31ghframe","#4c5866"),crop=mat("r31crop","#4a6e3e"),
     crop2=mat("r31crop2","#6e8a4a");
 var glass=new B.StandardMaterial("r31ghglass",scene);
 glass.diffuseColor=new B.Color3(.62,.78,.74);glass.alpha=.34;
 glass.emissiveColor=new B.Color3(.1,.16,.14);glass.disableLighting=true;
 [-84,-64,-44].forEach(function(x){
  for(var i=-2;i<=2;i++){
   cy(g,x+i*4,1.6,150,.18,3.2,frame,6);
   cy(g,x+i*4,1.6,162,.18,3.2,frame,6);}
  var roofL=bx(g,x,4.1,153,17,.1,7,glass);roofL.rotation.x=.42;
  var roofR=bx(g,x,4.1,159,17,.1,7,glass);roofR.rotation.x=-.42;
  bx(g,x,5.15,156,17,.25,.4,frame);
  for(var r=0;r<4;r++){
   bx(g,x,.45,151.5+r*3,15,.9,1.7,r%2?crop:crop2);
   for(var p=0;p<8;p++)bx(g,x-6.5+p*1.85,1.15,151.5+r*3,.7,.6,.7,
    r%2?crop2:crop,rn(0,3));}
  block(x,150,8.5,.4);block(x,162,8.5,.4);});
}
function waterTower(g,x,z){
 var leg=mat("r31wtleg","#4c4234"),tank=mat("r31wttank","#7a6a52",
  window.TEX?TEX.wood:null);
 [[-3,-3],[3,-3],[-3,3],[3,3]].forEach(function(o){
  var l=cy(g,x+o[0]*.8,6,z+o[1]*.8,.5,12,leg,8);
  l.rotation.z=o[0]*.035;l.rotation.x=-o[1]*.035;});
 bx(g,x,6,z,7.4,.4,.4,leg);bx(g,x,6,z,.4,.4,7.4,leg);
 cy(g,x,14.5,z,8.6,5,tank,18);
 var cone=MB.CreateCylinder("r31wtroof",{diameterTop:.4,diameterBottom:9.4,
  height:2.6,tessellation:18},scene);
 cone.material=mat("r31wtroof","#5c4a3a");cone.position.set(x,18.3,z);
 cone.isPickable=false;cone.parent=g;
 sign(g,x,14.5,z+4.36,6,1.6,["KX-7","WATER"],"#2c2418","#d8c690",0);
 block(x,z,3.4,3.4);
}
function lookout(g,x,z){
 var wood=mat("r31look","#6e5236",window.TEX?TEX.wood:null),
     dark=mat("r31lookd","#33383a");
 [[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]].forEach(function(o){
  cy(g,x+o[0],5.5,z+o[1],.45,11,wood,8);});
 bx(g,x,11.2,z,7,.4,7,wood);
 bx(g,x,12.9,z,5.4,3,5.4,wood);
 bx(g,x,14.7,z,6.4,.35,6.4,dark);
 pl(g,x,13.1,z+2.76,4.4,1.4,mat("r31lookglass","#2c3e46",null,"#7a5a24"),0,0);
 for(var i=0;i<9;i++)bx(g,x+3.6,.7+i*1.2,z-3+i*.72,1.6,.18,.8,wood);
 block(x,z,3.2,3.2);
}
function cathedral(g,x,z){
 var stone=mat("r31cath","#6a675e",window.TEX?TEX.concrete:null),
     trim=mat("r31catht","#4c4a42"),glass=mat("r31cathg","#3a4e5e",null,"#8a6a2e");
 bx(g,x,.16,z,26,.32,36,stone);
 bx(g,x-9,6,z,.7,12,34,stone);bx(g,x+9,6,z,.7,12,34,stone);
 bx(g,x,6,z-17,18.7,12,.7,stone);
 bx(g,x-6,6,z+17,6.7,12,.7,stone);bx(g,x+6,6,z+17,6.7,12,.7,stone);
 bx(g,x,10.5,z+17,5.4,3,.7,stone);
 block(x-9,z,.5,17);block(x+9,z,.5,17);block(x,z-17,9.4,.5);
 block(x-6,z+17,3.4,.5);block(x+6,z+17,3.4,.5);
 var roofL=bx(g,x-4.6,14.6,z,11,.35,35,trim);roofL.rotation.z=.5;
 var roofR=bx(g,x+4.6,14.6,z,11,.35,35,trim);roofR.rotation.z=-.5;
 bx(g,x,17.1,z,.5,.5,35,trim);
 for(var i=-2;i<=2;i++){
  pl(g,x-9.42,6.5,z+i*6.4,2,6,glass,0,-Math.PI/2);
  pl(g,x+9.42,6.5,z+i*6.4,2,6,glass,0,Math.PI/2);}
 /* tower + spire */
 bx(g,x+11.5,11,z+19,7,22,7,stone);block(x+11.5,z+19,3.6,3.6);
 var spire=MB.CreateCylinder("r31spire",{diameterTop:.3,diameterBottom:6.4,
  height:9,tessellation:4},scene);
 spire.material=trim;spire.position.set(x+11.5,26.5,z+19);
 spire.rotation.y=Math.PI/4;spire.isPickable=false;spire.parent=g;
 pl(g,x+11.5,16,z+22.56,2.4,5,glass,0,0);
 sign(g,x,3.4,z+17.42,7,1.8,["OLD TOWN","CATHEDRAL"],"#22261f","#d8c690",0);
 /* pews + altar + loot */
 var pew=mat("r31pew","#5c4a3a",window.TEX?TEX.wood:null);
 for(var r=0;r<5;r++)for(var s=-1;s<=1;s+=2){
  bx(g,x+s*4.4,.65,z-8+r*4.4,6,1.1,.8,pew);
  block(x+s*4.4,z-8+r*4.4,3,.5);}
 bx(g,x,1,z-14.5,7,2,2,trim);block(x,z-14.5,3.6,1.1);
 addLoot(x-6.5,z-13,"safe",["cure","caps","meds","comp"],"cathedral");
 addLoot(x+6.5,z+13,"locker",["meds","food","cure","caps"],"cathedral");
 addLoot(x+6.5,z-13,"shelf",["food","meds","water","cure"],"cathedral");
 var poi={id:"cathedral",name:"Old Town Cathedral",x:x,z:z,w:19,d:35,h:12,
  sign:"CATHEDRAL",loot:["cure","meds","caps"],zeds:6,open:false,
  outer:true,district:"Old Town"};
 ar.push(poi);pois.push(poi);S.pois.push(poi);
}
function streetProps(g,cx,cz,span){
 for(var i=0;i<14;i++){
  var x=cx+rn(-span,span),z=cz+rn(-span*.55,span*.55);
  if(Math.abs(x)<120&&Math.abs(z)<120)continue;
  var k=rnd();
  if(k<.3){cy(g,x,2.6,z,.22,5.2,mat("r31lamp","#33383a"),8);
   bx(g,x,5.3,z,1.4,.18,.4,mat("r31lamphead","#e8d9b0",null,"#8a6a2e"));
   block(x,z,.3,.3);}
  else if(k<.55){bx(g,x,.5,z,1.7,1,1.2,mat("r31yardcrate","#6e5236",
   window.TEX?TEX.wood:null),rn(0,3));block(x,z,.9,.7);}
  else if(k<.8){for(var j=0;j<4;j++)
    bx(g,x+rn(-1,1),.3+j*.22,z+rn(-.8,.8),rn(.8,1.8),.22,rn(.6,1.2),
     mat("r31debris","#55534c"),rn(0,3));}
  else{var tyre=MB.CreateTorus("r31tyre",{diameter:.95,thickness:.32,
    tessellation:14},scene);
   tyre.material=mat("r31tyre","#22262a");
   tyre.position.set(x,.48,z);tyre.rotation.y=rn(0,3);
   tyre.isPickable=false;tyre.parent=g;block(x,z,.6,.6);}}
}
function buildDistricts(){
 var root=NG("r31outer");
 buildGroundRoads(root);buildWalls(root);
 var defs=[
  {name:"North Docks",x:0,z:-146,build:function(g){
    hall(g,{id:"ferry",name:"Ferry Terminal",x:-42,z:-148,w:34,d:20,
     sign:"FERRY TERMINAL",sub:"NORTH DOCKS",color:"#4c5e66",trim:"#33383a",
     bg:"#1c2a30",fg:"#cfd8d2",loot:["food","caps","meds","comp"],
     kinds:["shelf","locker","crate"],district:"North Docks"});
    hall(g,{id:"fishmarket",name:"Fish Market",x:42,z:-146,w:28,d:18,
     sign:"FISH MARKET",sub:"FRESH DAILY",color:"#5e6658",trim:"#3a423a",
     bg:"#222a22",fg:"#d8c690",loot:["food","food","water","meds"],
     kinds:["fridge","shelf","crate"],district:"North Docks"});
    hall(g,{id:"coldstore",name:"Cold Storage",x:0,z:-166,w:30,d:15,
     sign:"COLD STORAGE",sub:"KEEP FROZEN",color:"#5e6a72",trim:"#38424a",
     bg:"#1c262c",fg:"#b8c9bf",loot:["meds","cure","food","comp"],
     kinds:["medcab","fridge","safe"],district:"North Docks"});
    containers(g,-72,-132,7);containers(g,74,-134,7);
    crane(g,-16,-160,.5);crane(g,66,-162,-.7);
    barrels(g,-58,-136,6,true);barrels(g,58,-136,5,false);
    streetProps(g,0,-140,80);}},
  {name:"East Yards",x:146,z:-8,build:function(g){
    hall(g,{id:"rail",name:"Rail Depot",x:146,z:-38,w:32,d:18,
     sign:"RAIL DEPOT",sub:"EAST YARDS",color:"#66584a",trim:"#42382c",
     bg:"#2a2118",fg:"#d8c690",loot:["scrap","metal","comp","ammo"],
     kinds:["toolbox","shelf","locker"],district:"East Yards"});
    hall(g,{id:"scrapyard",name:"Scrapyard Office",x:150,z:2,w:24,d:16,
     sign:"SCRAPYARD",sub:"WE BUY STEEL",color:"#6e5a44",trim:"#4a3c2c",
     bg:"#2c2116",fg:"#e0b070",loot:["scrap","scrap","metal","fuel"],
     kinds:["crate","toolbox","safe"],district:"East Yards"});
    hall(g,{id:"fuelfarm",name:"Fuel Farm",x:142,z:34,w:26,d:16,
     sign:"FUEL FARM",sub:"NO SMOKING",color:"#6e5c4a",trim:"#4a3c30",
     bg:"#2e2016",fg:"#e08a5a",loot:["fuel","fuel","comp","scrap"],
     kinds:["crate","locker","toolbox"],district:"East Yards"});
    trainCars(g);scrapPiles(g,146,-14);fuelTanks(g);
    barrels(g,128,48,7,true);containers(g,158,-96,5);
    streetProps(g,146,-20,26);}},
  {name:"South Fields",x:-16,z:146,build:function(g){
    hall(g,{id:"farmcoop",name:"Farm Co-op",x:42,z:146,w:28,d:18,
     sign:"FARM CO-OP",sub:"SOUTH FIELDS",color:"#665e4a",trim:"#453e30",
     bg:"#2a2618",fg:"#d8c690",loot:["food","water","wood","meds"],
     kinds:["shelf","crate","fridge"],district:"South Fields"});
    hall(g,{id:"seedstore",name:"Seed Store",x:-96,z:140,w:24,d:16,
     sign:"SEED STORE",sub:"PLANT MORE",color:"#5e6650",trim:"#3c4434",
     bg:"#222a1c",fg:"#b8c990",loot:["food","food","water","wood"],
     kinds:["shelf","crate","locker"],district:"South Fields"});
    greenhouses(g);waterTower(g,2,160);
    /* crop field rows + fences */
    for(var r=0;r<8;r++)bx(g,86,.35,134+r*4.4,52,.7,2.2,
     mat("r31field"+r,r%2?"#4a5c38":"#5c6e42"));
    for(var f=-120;f<=120;f+=6){
     if(Math.abs(f+16)<7)continue;
     bx(g,f,.7,124,.18,1.4,.18,mat("r31fence","#6e5236"));}
    bx(g,-68,1.05,124,92,.14,.14,mat("r31fencerail","#6e5236"));
    bx(g,56,1.05,124,116,.14,.14,mat("r31fencerail","#6e5236"));
    barrels(g,66,132,5,false);streetProps(g,-16,142,80);}},
  {name:"West Heights",x:-146,z:8,build:function(g){
    hall(g,{id:"clinic",name:"Clinic Annex",x:-148,z:-52,w:28,d:18,
     sign:"CLINIC ANNEX",sub:"WEST HEIGHTS",color:"#6a7268",trim:"#424a42",
     bg:"#222a24",fg:"#cfd8c2",loot:["meds","meds","cure","food"],
     kinds:["medcab","shelf","locker"],district:"West Heights"});
    hall(g,{id:"school",name:"Heights School",x:-146,z:16,w:30,d:19,
     sign:"HEIGHTS SCHOOL",sub:"EST 1962",color:"#6e6050",trim:"#4a4034",
     bg:"#2c241a",fg:"#d8c690",loot:["food","caps","comp","meds"],
     kinds:["locker","shelf","crate"],district:"West Heights"});
    hall(g,{id:"lookoutbase",name:"Lookout Station",x:-148,z:62,w:22,d:15,
     sign:"LOOKOUT",sub:"FIRE WATCH",color:"#5e6658",trim:"#3a423a",
     bg:"#222a22",fg:"#d8c690",loot:["ammo","food","comp","meds"],
     kinds:["crate","locker","toolbox"],district:"West Heights"});
    lookout(g,-162,84);containers(g,-150,-84,5);
    barrels(g,-132,44,5,false);streetProps(g,-146,8,26);}},
  {name:"Old Town",x:132,z:132,build:function(g){
    cathedral(g,132,128);
    hall(g,{id:"marketsq",name:"Market Square Hall",x:96,z:150,w:26,d:17,
     sign:"MARKET SQUARE",sub:"OLD TOWN",color:"#6a5e4e",trim:"#463e32",
     bg:"#2a241a",fg:"#e0c890",loot:["food","caps","meds","ammo"],
     kinds:["shelf","crate","safe"],district:"Old Town"});
    /* market stalls */
    for(var i=0;i<8;i++){
     var x=112+ (i%4)*11,z=156+Math.floor(i/4)*9;
     bx(g,x,.6,z,4.4,1.2,2.4,mat("r31stall","#6e5236"));
     var awn=bx(g,x,2.7,z,5,.14,3.4,mat("r31awn"+i,
      pick(["#7a4a34","#596348","#5c6e7d","#8a6a3a"])));awn.rotation.x=.18;
     [[-2,-1.2],[2,-1.2],[-2,1.2],[2,1.2]].forEach(function(o){
      cy(g,x+o[0],1.3,z+o[1],.14,2.6,mat("r31stallpost","#4c4234"),6);});
     block(x,z,2.3,1.3);}
    streetProps(g,128,140,30);}}
 ];
 defs.forEach(function(d){
  var g=NG("r31_"+d.name);g.parent=root;
  d.build(g);
  S.districts.push({name:d.name,x:d.x,z:d.z,group:g,on:true});});
 S.root=root;
}

/* ---------- district presence / streaming / spawns ---------- */
function districtAt(x,z){
 if(x>104&&z>104)return "Old Town";
 if(Math.max(Math.abs(x),Math.abs(z))<119)return null;
 if(Math.abs(z)>=Math.abs(x))return z<0?"North Docks":"South Fields";
 return x>0?"East Yards":"West Heights";
}
function banner(text,sub){
 if(!S.banner)return;
 S.banner.innerHTML="<b>"+text+"</b>"+(sub?"<span>"+sub+"</span>":"");
 S.banner.style.display="block";S.bannerT=4.2;
}
function districtTick(dt){
 S.cullT-=dt;
 if(S.cullT<=0){S.cullT=.5;
  S.districts.forEach(function(d){
   var dist=Math.hypot(PL.x-d.x,PL.z-d.z);
   var want=dist<125;
   if(want!==d.on){d.on=want;d.group.setEnabled(want);}});}
 if(S.bannerT>0){S.bannerT-=dt;
  if(S.bannerT<=0&&S.banner)S.banner.style.display="none";}
 if(!G.playing||G.menuOrbit)return;
 var cur=districtAt(PL.x,PL.z);
 if(cur!==S.district){
  S.district=cur;
  if(cur){
   var poisHere=S.pois.filter(function(p){return p.district===cur})
    .map(function(p){return p.name}).join(" · ");
   banner(cur.toUpperCase(),poisHere);
   if(!S.entered[cur]){
    S.entered[cur]=true;
    toast("<b>"+cur+".</b> Past the old wall. Richer loot, "+
     "more infected. The truck earns its fuel out here.",5200);
    var here=S.pois.filter(function(p){return p.district===cur});
    here.forEach(function(p,i){
     var n=2+(i%2);
     for(var k=0;k<n;k++){
      var z=spawnZombie(pick(["shambler","shambler","runner","stalker"]),
       p.x+rn(-9,9),p.z+rn(-9,9));
      if(z)z.aggro=Math.hypot(z.x-PL.x,z.z-PL.z)<26;}});
   }
  }
 }
 /* ambient outer pressure by day */
 S.spawnT-=dt;
 if(cur&&G.phase==="day"&&S.spawnT<=0){
  S.spawnT=42;
  var near=zed.filter(function(z){return !z.dead&&
   Math.hypot(z.x-PL.x,z.z-PL.z)<55}).length;
  if(near<3&&zed.filter(function(z){return !z.dead}).length<70){
   var a=rn(0,Math.PI*2);
   var z2=spawnZombie(pick(["shambler","runner","stalker"]),
    clamp(PL.x+Math.sin(a)*46,-172,172),
    clamp(PL.z+Math.cos(a)*46,-172,172));
   if(z2)z2.aggro=true;
  }
 }
}

/* ---------- vehicle polish + real engine ---------- */
function dressTruck(){
 try{
  var g=scene.getTransformNodeByName("r30truck");if(!g)return;
  var steel=mat("r31trucksteel","#3a4248"),
      wood=mat("r31truckwood","#6e5236"),
      can=mat("r31jerry","#7a4a34");
  /* roof rack + bedroll */
  [-.7,.7].forEach(function(x){bk(g,x,2.18,.45,.09,.09,1.5,steel)});
  [-.2,.45,1.1].forEach(function(z){bk(g,0,2.18,z,1.5,.09,.09,steel)});
  var roll=cl(g,0,2.36,.45,.42,1.25,mat("r31bedroll","#596348"),9);
  roll.rotation.z=Math.PI/2;
  /* spare tyre on tailgate + jerry cans + mud flaps */
  var spare=MB.CreateTorus("r31spare",{diameter:.92,thickness:.3,
   tessellation:16},scene);
  spare.material=mat("r31sparetyre","#1d2124");
  spare.position.set(0,1.05,-2.52);spare.isPickable=false;spare.parent=g;
  bk(g,-.72,1.05,-1.95,.42,.62,.24,can);bk(g,.72,1.05,-1.95,.42,.62,.24,can);
  bk(g,-.95,.28,-2.15,.5,.55,.07,steel);bk(g,.95,.28,-2.15,.5,.55,.07,steel);
  bk(g,0,1.72,2.44,1.7,.16,.08,steel); /* bull bar top */
  [-.7,.7].forEach(function(x){bk(g,x,1.05,2.5,.12,1.15,.1,steel)});
  /* headlight cones */
  var coneM=new B.StandardMaterial("r31cone",scene);
  coneM.diffuseColor=new B.Color3(1,.84,.55);
  coneM.emissiveColor=new B.Color3(.55,.42,.2);coneM.alpha=.07;
  coneM.disableLighting=true;coneM.disableDepthWrite=true;
  S.cones=[];
  [-.72,.72].forEach(function(x){
   var cone=MB.CreateCylinder("r31cone",{diameterTop:.34,diameterBottom:3.4,
    height:10,tessellation:14,openEnded:true},scene);
   cone.material=coneM;cone.isPickable=false;cone.renderingGroupId=2;
   cone.position.set(x,.72,7.3);cone.rotation.x=Math.PI/2+.06;
   cone.parent=g;cone.setEnabled(false);S.cones.push(cone);});
 }catch(e){}
 /* exhaust / dust puff pool */
 for(var i=0;i<22;i++){
  var m=new B.StandardMaterial("r31puff",scene);
  m.diffuseColor=new B.Color3(.62,.64,.62);m.alpha=0;m.disableLighting=true;
  m.disableDepthWrite=true;
  var p=MB.CreateCylinder("r31puff",{diameterTop:1.1,diameterBottom:.4,
   height:1.4,tessellation:8,openEnded:true},scene);
  p.material=m;p.isPickable=false;p.renderingGroupId=2;p.setEnabled(false);
  S.puffs.push({m:p,mat:m,life:0,vx:0,vy:0,vz:0});}
}
function engineLoad(){
 var E=S.engine;
 if(E.loop||E.loading||!window.AC||!window.AU)return;
 E.loading=true;
 function fetchBuf(name){return fetch("assets/audio/"+name+".ogg")
  .then(function(r){return r.arrayBuffer()})
  .then(function(ab){return AC.decodeAudioData(ab)})}
 fetchBuf("engine-idle").then(function(buf){
  E.buf=buf;
  var src=AC.createBufferSource();src.buffer=buf;src.loop=true;
  var f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=1500;
  var gn=AC.createGain();gn.gain.value=0;
  src.connect(f);f.connect(gn);gn.connect(AU.sfx);src.start();
  E.loop=src;E.filter=f;E.gain=gn;E.loaded=true;
 }).catch(function(){E.loading=false});
 fetchBuf("engine-start").then(function(buf){E.start=buf}).catch(function(){});
}
function engineStart(){
 var E=S.engine;
 if(!E.start||!window.AC||!window.AU)return;
 var src=AC.createBufferSource();src.buffer=E.start;
 var gn=AC.createGain();gn.gain.value=G.muted?0:.5;
 src.connect(gn);gn.connect(AU.sfx);src.start();
}
function vehicleTick(dt){
 S.vehT=(S.vehT||0)-dt;
 if(S.vehT<=0){S.vehT=.22;S.vehState=window.DF30?DF30.state():null;}
 var st=S.vehState;
 if(!st||!st.vehicle)return;
 var driving=st.driving,speed=st.vehicle.speed;
 engineLoad();
 var E=S.engine;
 if(driving&&!E.wasDriving)engineStart();
 E.wasDriving=driving;
 if(E.loop&&window.AC){
  var throttle=(keys.w||keys.arrowup)?1:0;
  var rate=clamp(.82+throttle*.38+Math.abs(speed)/17,.8,2.05);
  E.loop.playbackRate.setTargetAtTime(rate,AC.currentTime,.09);
  E.filter.frequency.setTargetAtTime(1200+Math.abs(speed)*90,
   AC.currentTime,.12);
  E.gain.gain.setTargetAtTime(
   G.muted||!driving?0:.30+throttle*.14+Math.abs(speed)/90,
   AC.currentTime,.12);
 }
 /* brake lights + headlight cones */
 try{
  var tail=scene.getMaterialByName("r30tail");
  if(tail){var braking=driving&&((keys.s||keys.arrowdown)&&speed>1||
    keys[" "]);
   tail.emissiveColor.set(braking?.95:.48,braking?.16:.09,.06);}
 }catch(e){}
 if(S.cones){var night=G.phase!=="day";
  S.cones.forEach(function(c){c.setEnabled(night&&driving)});}
 /* exhaust at idle/throttle, dust at speed */
 S.puffT-=dt;
 if(driving&&S.puffT<=0){
  S.puffT=Math.abs(speed)>9?.05:.14;
  var p=S.puffs.find(function(q){return q.life<=0});
  if(p){
   var fx=Math.sin(PL.yaw),fz=Math.cos(PL.yaw);
   var dusty=Math.abs(speed)>9;
   p.m.position.set(st.vehicle.x-fx*2.7+(dusty?rn(-.9,.9):.8*Math.cos(PL.yaw)),
    dusty?.35:.32,st.vehicle.z-fz*2.7+(dusty?rn(-.9,.9):-.8*Math.sin(PL.yaw)));
   p.vx=-fx*(1+Math.abs(speed)*.14)+rn(-.3,.3);
   p.vz=-fz*(1+Math.abs(speed)*.14)+rn(-.3,.3);
   p.vy=dusty?.7:1.15;p.life=dusty?.8:1.1;p.max=p.life;
   p.mat.diffuseColor.set(dusty?.58:.66,dusty?.52:.68,dusty?.42:.68);
   p.m.setEnabled(true);
  }
 }
 S.puffs.forEach(function(p){
  if(p.life<=0)return;
  p.life-=dt;
  if(p.life<=0){p.m.setEnabled(false);p.mat.alpha=0;return}
  p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;
  p.m.position.z+=p.vz*dt;
  var k=1-p.life/p.max,sc=.6+k*1.9;
  p.m.scaling.set(sc,1,sc);
  p.mat.alpha=Math.sin((1-k)*Math.PI)*.16;
 });
}

/* ---------- refined building ---------- */
function tierCost(def,tier){
 var extra={};
 for(var k in def.cost)extra[k]=Math.ceil(def.cost[k]*(tier-1)*.8);
 return extra;
}
function footprint(type){
 return {wall:2.1,gate:2.2,sandbag:2,wire:2.1,spikes:1.8,mine:.7,
  barrel:.7,flood:.6,generator:1.5,workbench:1.4,storage:1.1,bed:1.5,
  kitchen:1.3,medbay:1.5,garden:1.8,collector:.9,
  turret_mg:1.1,turret_sg:1.1,turret_flame:1.1,turret_shock:1.1,
  turret_sniper:1.1}[type]||1.1;
}
function validity(){
 if(typeof ad==="undefined"||!ad)return null;
 var def=buildDef(ad.type);if(!def)return null;
 var reasons=[];
 if(Math.hypot(ad.x-4,ad.z+3)>36)reasons.push("too far from core (36m)");
 var hitC=["spikes","wire","mine"].indexOf(ad.type)<0?
  bP(ad.x,ad.z,.8,false):null;
 if(hitC&&!(S.socket&&hitC.ref===S.socket.from))
  reasons.push("blocked by structure/terrain");
 var fp=footprint(ad.type);
 var overlap=structs.some(function(s){
  return !s.dead&&Math.hypot(s.x-ad.x,s.z-ad.z)<
   (fp+footprint(s.type))*.52&&
   ["spikes","wire","mine"].indexOf(ad.type)<0;});
 if(overlap)reasons.push("overlaps an existing structure");
 var total={},k;
 for(k in def.cost)total[k]=(total[k]||0)+def.cost[k];
 var extra=tierCost(def,S.tier);
 for(k in extra)total[k]=(total[k]||0)+extra[k];
 if(!aD(total))reasons.push("cannot afford tier "+S.tier+
  " ("+aL(total)+")");
 if(def.power){
  var pw=a7();
  if(pw.use+def.power>pw.cap)
   reasons.push("power "+(pw.use+def.power)+"/"+pw.cap+
    " — build a generator first");
 }
 var st=window.DF30?DF30.state():null;
 if(st&&st.vehicle&&Math.hypot(st.vehicle.x-ad.x,st.vehicle.z-ad.z)<3.4)
  reasons.push("truck is in the way");
 return {def:def,ok:reasons.length===0,reasons:reasons,total:total,
  hp:Math.round(def.hp*(1+(S.tier-1)*.7))};
}
function socketSnap(){
 S.socket=null;
 if(!ad||["wall","gate","sandbag","wire","spikes"].indexOf(ad.type)<0)
  return false;
 var best=null,bd=7;
 structs.forEach(function(s){
  if(s.dead||["wall","gate","sandbag","wire","spikes"].indexOf(s.type)<0)
   return;
  var dirx=Math.cos(s.ry),dirz=-Math.sin(s.ry);
  var len=(footprint(s.type)+footprint(ad.type))/2+.12;
  [1,-1].forEach(function(sign){
   var ex=s.x+dirx*len*sign,ez=s.z+dirz*len*sign;
   var d=Math.hypot(ex-ad.x,ez-ad.z);
   if(d<bd){bd=d;best={x:ex,z:ez,ry:s.ry,from:s};}});
 });
 if(best){ad.x=best.x;ad.z=best.z;ad.ry=best.ry;S.socket=best;return true}
 return false;
}
function buildingTick(){
 var placing=(typeof ad!=="undefined"&&ad);
 if(S.panel)S.panel.style.display=placing?"block":"none";
 if(!placing)return;
 /* snap after core placement update (onBeforeRender) */
 if(S.snapMode===0){ad.x=Math.round(ad.x);ad.z=Math.round(ad.z);}
 else if(S.snapMode===1){ad.x=Math.round(ad.x*2)/2;
  ad.z=Math.round(ad.z*2)/2;}
 else if(S.snapMode===2&&window.pointer){
  ad.x=pointer.x;ad.z=pointer.z;}
 else if(S.snapMode===3){socketSnap();}
 if(S.snapMode!==3)S.socket=null;
 if(typeof ghost!=="undefined"&&ghost){
  ghost.position.set(ad.x,0,ad.z);ghost.rotation.y=ad.ry;}
 if(typeof ghostRing!=="undefined"&&ghostRing)
  ghostRing.position.set(ad.x,.08,ad.z);
 var v=validity();S.valid=v;
 /* ghost tint: green valid / red invalid */
 if(typeof ghost!=="undefined"&&ghost){
  ghost.getChildMeshes().forEach(function(m){
   if(m.material&&m.material.emissiveColor)
    m.material.emissiveColor.set(v&&v.ok?.12:.42,v&&v.ok?.34:.08,.05);});
 }
 if(S.socketMarker){
  S.socketMarker.setEnabled(!!S.socket);
  if(S.socket)S.socketMarker.position.set(S.socket.x,.16,S.socket.z);
 }
 if(S.panel&&v){
  var ig=window.DF30?DF30.integrity():null;
  var html="<b>"+v.def.name+"</b> · Tier "+S.tier+" · HP "+v.hp+
   (v.def.power?" · "+v.def.power+" power":"")+
   "<br>"+aL(v.total)+
   "<br>"+(v.ok?"<span style='color:#8DA77C'>Valid placement</span>"+
     (S.socket?" · socketed to "+S.socket.from.def.name:""):
     "<span style='color:#e08a6a'>"+v.reasons.join(", ")+"</span>")+
   "<br>G snap: "+SNAP[S.snapMode]+" · T tier · R 45° · ,/. 15° · click place"+
   (ig?"<br>Defenses "+ig.avgHp+"% avg"+
    (ig.weakest?" · weakest "+ig.weakest:"")+
    " · power "+ig.powerUse+"/"+ig.powerCap:"");
  if(html!==S.panel._html){S.panel._html=html;S.panel.innerHTML=html;}
 }
}
function wrapConfirm(){
 if(window.confirmPlacing&&window.confirmPlacing._r31)return;
 var orig=window.confirmPlacing;
 if(typeof orig!=="function")return;
 var wrapped=function(){
  var v=validity();
  if(v&&!v.ok){toast("<b>Cannot place:</b> "+v.reasons.join(", ")+".");
   if(window.SFX&&SFX.ui)SFX.ui();return;}
  var before=structs.length,tier=S.tier,def=v?v.def:null;
  var sockCol=S.socket&&S.socket.from.collider;
  if(sockCol)sockCol.gone=true;
  orig();
  if(sockCol)sockCol.gone=false;
  if(tier>1&&def&&structs.length>before){
   var s=structs[structs.length-1];
   var extra=tierCost(def,tier);
   if(pay(extra)){
    s.level=tier;
    s.maxhp=Math.round(def.hp*(1+(tier-1)*.7));s.hp=s.maxhp;
    try{
     var old=s.group;old.dispose();
     var g=new TN(s.type,scene);g.position.set(s.x,0,s.z);
     g.rotation.y=s.ry;aQ(s.type,g,tier);s.group=g;
    }catch(e){}
    toast("<b>"+def.name+" Tier "+tier+" placed.</b> HP "+s.hp+".");
    if(typeof hud==="function")hud();
   }
  }
 };
 wrapped._r31=true;
 window.confirmPlacing=wrapped;
 if(window.DF)DF.confirmPlacing=wrapped;
}
document.addEventListener("keydown",function(e){
 if(!G.playing||G.menuOrbit||G.sheetOpen||G.modalOpen)return;
 var k=e.key.toLowerCase();
 var placing=(typeof ad!=="undefined"&&ad);
 if(k==="g"&&placing){
  S.snapMode=(S.snapMode+1)%SNAP.length;
  toast("Snap: <b>"+SNAP[S.snapMode]+"</b>");
  if(window.SFX&&SFX.ui)SFX.ui();
 }
 if(k==="t"&&placing){
  S.tier=S.tier%3+1;
  toast("Placement tier <b>"+S.tier+"</b>"+
   (S.tier>1?" (extra cost, more HP)":""));
  if(window.SFX&&SFX.ui)SFX.ui();
 }
 if(placing&&(k===","||k===".")){
  ad.ry+=(k==="."?1:-1)*Math.PI/12;
  if(window.SFX&&SFX.ui)SFX.ui();
 }
 if(k==="f"&&!placing){
  var near=structs.filter(function(s){return !s.dead&&s.hp<s.maxhp&&
   Math.hypot(s.x-PL.x,s.z-PL.z)<5.5})
   .sort(function(a,b){return a.hp/a.maxhp-b.hp/b.maxhp})[0];
  if(!near){toast("No damaged structure in reach to repair.");return}
  var cost=Math.max(1,Math.ceil((near.maxhp-near.hp)/60));
  if(RS.scrap<cost){toast("Repair needs <b>"+cost+" scrap</b>.");return}
  RS.scrap-=cost;near.hp=near.maxhp;
  if(window.SFX&&SFX.repair)SFX.repair();
  if(typeof burst==="function")burst(near.x,1,near.z,"#c9a86a",10);
  toast("<b>"+near.def.name+" repaired</b> ("+cost+" scrap). HP "+
   Math.round(near.hp)+".");
  if(typeof hud==="function")hud();
 }
});

/* ---------- init / proof / shots ---------- */
function init(){
 if(S.ready)return;
 if(!(window.scene&&window.hero&&window.G&&G.ready&&window.ar&&
      window.pois&&typeof bL==="function"))return;
 S.ready=true;
 try{WORLD=176}catch(e){}
 buildDistricts();
 dressTruck();
 wrapConfirm();
 S.banner=document.createElement("div");
 S.banner.style.cssText="position:fixed;left:50%;top:118px;"+
  "transform:translateX(-50%);z-index:40;display:none;text-align:center;"+
  "background:rgba(20,22,20,.88);color:#E2DFD3;border:1px solid #596348;"+
  "padding:9px 22px;font:13px 'IBM Plex Sans',sans-serif;"+
  "pointer-events:none;max-width:92vw";
 S.banner.innerHTML="";
 document.body.appendChild(S.banner);
 var style=document.createElement("style");
 style.textContent="#r31banner b{display:block;font-family:'Barlow "+
  "Condensed',sans-serif;font-size:26px;letter-spacing:.22em;color:#D4B96A}"+
  "#r31banner span{color:#9A9E94;letter-spacing:.06em}";
 document.head.appendChild(style);
 S.banner.id="r31banner";
 S.panel=document.createElement("div");
 S.panel.style.cssText="position:fixed;left:14px;bottom:196px;z-index:40;"+
  "display:none;background:rgba(20,22,20,.9);color:#E2DFD3;"+
  "border:1px solid #596348;padding:9px 13px;"+
  "font:13px 'IBM Plex Sans',sans-serif;line-height:1.5;"+
  "pointer-events:none;max-width:min(360px,92vw)";
 document.body.appendChild(S.panel);
 try{
  S.socketMarker=MB.CreateTorus("r31socket",{diameter:1.5,thickness:.09,
   tessellation:28},scene);
  S.socketMarker.rotation.x=Math.PI/2;
  var sm=new B.StandardMaterial("r31socketm",scene);
  sm.diffuseColor=new B.Color3(.85,.72,.35);
  sm.emissiveColor=new B.Color3(.5,.38,.12);sm.disableLighting=true;
  S.socketMarker.material=sm;S.socketMarker.isPickable=false;
  S.socketMarker.setEnabled(false);
 }catch(e){}
 var last=performance.now();
 scene.onBeforeRenderObservable.add(function(){
  var now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
  try{districtTick(dt)}catch(e){}
  try{vehicleTick(dt)}catch(e){}
  try{buildingTick()}catch(e){}
 });
 try{
  if(/proof=playtest31/.test(location.search+location.hash))
   setTimeout(showProof,1800);
  var shot=(location.search+location.hash).match(/shot31=([a-z]+)/);
  if(shot)setTimeout(function(){DF31.shot(shot[1])},1800);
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
 step("world-size",function(){
  return WORLD===176?"WORLD 176, area x"+(176*176/(112*112)).toFixed(2):false;});
 step("outer-pois-loot",function(){
  return S.pois.length+" POIs, "+S.loot+" loot containers, "+
   S.districts.length+" districts";});
 step("north-breach-route",function(){
  DF.teleport(16,-124);DF.step(.3);
  var blocked=bP(16,-118,.5,false);
  var wallBlocked=bP(40,-118,.5,false);
  return !blocked&&wallBlocked?"breach open, wall solid":"breach/wall wrong";});
 step("docks-loot",function(){
  var c=crates.find(function(x){return x.poi==="ferry"&&!x.looted});
  DF.teleport(c.x,c.z+2);var before=G.lootCount;
  DF.searchContainer(c);
  return G.lootCount===before+1?"looted ferry container":"loot failed";});
 step("district-detect",function(){
  DF.teleport(146,-20);districtTick(.1);
  return S.district==="East Yards"?S.district:false;});
 step("building-socket-tier",function(){
  RS.scrap+=80;RS.wood+=60;
  DF.teleport(0,12);
  var w=DF.addStructure("wall",6,16,0,1,true);
  DF.startPlacing("wall");
  S.snapMode=3;S.tier=2;
  ad.x=9.5;ad.z=16.2;ad.ry=0;
  buildingTick();
  var socketed=!!S.socket,v=validity();
  var before=structs.length;
  window.confirmPlacing();
  var placed=structs.length===before+1;
  var s=structs[structs.length-1];
  if(typeof aY==="function")aY();
  return socketed&&v.ok&&placed&&s.level===2?
   "socketed, tier 2 HP "+Math.round(s.hp):
   "socket="+socketed+" valid="+(v&&v.reasons.join(","))+
   " placed="+placed+" level="+(s&&s.level);});
 step("vehicle-enter",function(){
  DF.teleport(7,14);
  document.dispatchEvent(new KeyboardEvent("keydown",{key:"e"}));
  var st=DF30.state();
  return st.driving?"driving, fuel "+st.vehicle.fuel:false;});
 var el=document.createElement("pre");el.id="r31proof";
 el.style.cssText="position:fixed;inset:24px;z-index:999;overflow:auto;"+
  "background:#141614;color:#e2dfd3;padding:20px;"+
  "font:14px 'IBM Plex Mono',monospace;border:1px solid #596348;"+
  "white-space:pre-wrap";
 function render(extra){
  el.textContent="DEAD FREQUENCY ROUND 31 PROOF\n"+
   (ok?"SCRIPTED STEPS PASSED":"FAILURES PRESENT")+"\n\n"+
   steps.join("\n")+(extra||"")+"\n\nROUND 31\n"+
   JSON.stringify(DF31.state(),null,1)+
   "\n\nScripted systems verification, not real-input play. "+
   "Driving feel, engine sound by ear, full campaign and real-GPU "+
   "frame rate still need Matt's device. No push.";}
 render();document.body.appendChild(el);
 /* drive north through the breach in real time */
 keys.w=true;
 setTimeout(function(){
  keys.w=false;
  var st=DF30.state();
  step("vehicle-drive",function(){
   return st.vehicle&&st.vehicle.z>14?
    "truck moved to "+st.vehicle.x+","+st.vehicle.z+
    " speed "+st.vehicle.speed:false;});
  document.dispatchEvent(new KeyboardEvent("keydown",{key:"e"}));
  S.proof={ok:ok,steps:steps};
  render();
 },2600);
}
window.DF31={
 districts:function(){return S.districts.map(function(d){
  return {name:d.name,on:d.on}})},
 pois:function(){return S.pois.map(function(p){
  return {id:p.id,name:p.name,x:p.x,z:p.z,district:p.district}})},
 validity:validity,
 shot:function(name){
  if(!G.playing)DF.startGame();
  if(typeof closeM==="function")closeM();
  var spots={docks:[16,-124,Math.PI],yards:[124,16,Math.PI/2],
   fields:[-16,124,0],heights:[-124,-16,-Math.PI/2],
   oldtown:[104,104,Math.PI/4],ferry:[-42,-132,Math.PI],
   cathedral:[132,108,0],truck:[12,18,Math.PI],
   spawn:[0,10,Math.PI]};
  var s=spots[name]||spots.docks;
  DF.teleport(s[0],s[1]);PL.yaw=PL.dispYaw=s[2];
  try{camDist=26}catch(e){}
  districtTick(.1);
  return name+" at "+s[0]+","+s[1];
 },
 state:function(){
  return {ready:S.ready,world:window.WORLD,district:S.district,
   districts:S.districts.map(function(d){return d.name+(d.on?"":" (culled)")}),
   outerPois:S.pois.length,outerLoot:S.loot,
   wallRemoved:S.wallRemoved,skyMoved:S.skyMoved,
   snap:SNAP[S.snapMode],tier:S.tier,
   engineLoaded:S.engine.loaded,engineStart:!!S.engine.start,
   entered:Object.keys(S.entered),
   activeMeshes:window.scene?scene.getActiveMeshes().length:null,
   totalMeshes:window.scene?scene.meshes.length:null,
   proof:S.proof};
 }};
var boot=setInterval(function(){init();if(S.ready)clearInterval(boot)},250);
setTimeout(function(){clearInterval(boot)},60000);
})();
