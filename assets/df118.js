/* Round 118 recursive perf. Matt on R117: getting better,
   keep going. R117 moved far-district work into the menu
   preload; R118 cuts the remaining in-play frame JS and
   shortens that preload without moving work back into play:
   - game.js: model packs load in a 3-wide pool at the menu
     (2 in play, 1 when frames are long) instead of strictly
     one-at-a-time; far staged zombies (>54m) skip limb
     animation in play and at the menu orbit; structure
     status lamps refresh at ~4.5Hz instead of every frame
     (array alloc + two colour writes per structure per
     frame); power cap/use cached 250ms (was a full structs
     scan every frame, twice with audio); turret target
     scans stagger at 150ms; beacon material swaps only on
     blink toggle; camera target reuses one Vector3; HUD
     and compass throttle harder when frames are long;
     governor checks every 12 frames and recovers sooner.
   - df117: recorded-sound fetch 3 -> 6 concurrent, and
     DF117.completeFlag is actually published (game.js read
     it to relax the menu render cap after preload, but it
     was never set, so the menu stayed at 220ms renders).
   - df114: dynamic-light radius 48/40m -> 38/32m, fewer
     simultaneous lights in every shader variant.
   - This layer: cap texture anisotropy by quality (canvas
     textures are minted at 8x; on Low/Medium that is pure
     sampling cost at glancing angles for no visible gain
     at the governor's render scale) and report the R118
     counters for the baseline table. Original anisotropy
     is remembered per texture and restored on High. */
(function(){
"use strict";
var S={ready:false,errors:0,aniso:0,anisoCapped:0,
 lightsOn:0,ticks:0};
var orig=new WeakMap();
function tick(){
 S.ticks++;
 try{
  if(!window.scene||!window.G)return;
  var q=G.quality||"med";
  var cap=q==="low"?1:q==="med"?4:8;
  S.aniso=cap;
  var capped=0,tex=scene.textures||[];
  for(var i=0;i<tex.length;i++){
   var t=tex[i];
   if(!t||typeof t.anisotropicFilteringLevel!=="number")
    continue;
   if(!orig.has(t))orig.set(t,t.anisotropicFilteringLevel);
   var want=Math.min(orig.get(t),cap);
   if(t.anisotropicFilteringLevel!==want){
    t.anisotropicFilteringLevel=want;
   }
   if(want<orig.get(t))capped++;
  }
  S.anisoCapped=capped;
  var on=0,lights=scene.lights||[];
  for(var j=0;j<lights.length;j++)
   if(lights[j].isEnabled&&lights[j].isEnabled())on++;
  S.lightsOn=on;
 }catch(e){S.errors++;}
}
function init(){
 if(S.ready)return;
 S.ready=true;
 var raw=(window.DF109M&&DF109M.rawSetInterval)||setInterval;
 raw(tick,2000);
 tick();
}
window.DF118={
 state:function(){
  return{ready:S.ready,build:"R119",
   aniso:S.aniso,anisoCapped:S.anisoCapped,
   lightsOn:S.lightsOn,
   animSkip:(window.G&&G._skip118)||0,
   ticks:S.ticks,errors:S.errors};
 },
 tick:tick
};
init();
})();
