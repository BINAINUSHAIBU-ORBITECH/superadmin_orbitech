"use strict";
(function(){
  function startFirstPlayable(){
    if(window._orbitechAutoplayDone || !window.BTECH_STATE) return;
    const filtered=window.BTECH_STATE.filteredChannels||[];
    const all=window.BTECH_STATE.allChannels||[];
    let index=filtered.findIndex(ch=>ch&&ch.stream);
    if(index>=0){
      window._orbitechAutoplayDone=true;
      const v=document.getElementById("video");
      if(v){v.muted=true;v.autoplay=true;}
      window.playChannel?.(index);
      return;
    }
    const first=all.find(ch=>ch&&ch.stream);
    if(first){
      window.BTECH_STATE.filteredChannels=[first,...filtered.filter(ch=>ch.id!==first.id)];
      window.renderChannels?.();
      window.updateStats?.();
      window._orbitechAutoplayDone=true;
      const v=document.getElementById("video");
      if(v){v.muted=true;v.autoplay=true;}
      window.playChannel?.(0);
    }
  }
  document.addEventListener("DOMContentLoaded",()=>setTimeout(startFirstPlayable,7000),{once:true});
  // A catalog may arrive after the initial startup timeout.
  window.addEventListener("orbitech:catalog-ready",startFirstPlayable);
})();
