"use strict";
(function(){
  const poster="https://dummyimage.com/640x360/111827/ffffff&text=";
  function valid(url){try{return new URL(String(url||"")).protocol==="https:"}catch{return false}}
  function normalize(e,i){if(!e||!valid(e.stream))return null;return {...e,id:e.id?`${e.countryCode}-${e.id}`:`public-${e.countryCode}-${i+1}`,logo:e.logo||poster+encodeURIComponent(e.name),live:true,category:"Movies"}}
  function apply(list){window.BTECH_STATE.filteredChannels=window.applyPackageLimit?window.applyPackageLimit(list):list;window.BTECH_STATE.currentIndex=0;window.renderChannels?.();window.updateStats?.()}
  function load(){
    const raw=Array.isArray(window.BTECH_AUTHORIZED_MOVIE_STREAMS)?window.BTECH_AUTHORIZED_MOVIE_STREAMS:[];
    const channels=raw.map(normalize).filter(Boolean);
    const discovered=(window.BTECH_STATE?.allChannels||[]).filter(c=>String(c.id||"").startsWith("ia-"));
    const merged=[...channels];
    for(const item of discovered)if(!merged.some(c=>c.id===item.id))merged.push(item);
    window.BTECH_MOVIE_DATA=channels;window.BTECH_STATE.allChannels=merged;apply(merged);window.refreshMovieFilterOptions?.();
    const label=document.getElementById("channelCountLabel");
    if(label)label.textContent=`${merged.length.toLocaleString()} movie entries · archive discovery enabled`;
    return merged;
  }
  window.loadMovieChannels=load;window.loadAuthorizedMovieChannels=load;
  window.filterMovieChannels=function(type,value){let r=(window.BTECH_STATE.allChannels||[]).filter(c=>String(c.category).toLowerCase()==="movies");if(type&&value&&String(value).toLowerCase()!=="all")r=r.filter(c=>String(c[type]||"").toLowerCase()===String(value).toLowerCase());apply(r)};
  document.addEventListener("DOMContentLoaded",()=>{
    document.querySelectorAll(".country-btn").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".country-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");window.applyMovieFilters?.()}));
    document.querySelectorAll(".language-btn").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".language-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");window.applyMovieFilters?.()}));
    document.querySelectorAll(".category-btn").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".category-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");window.applyMovieFilters?.()}));
    load();
  });
})();
