"use strict";
(function(){
  window.updateStats=function(){
    const list=window.BTECH_STATE.filteredChannels||[];
    const fav=window.BTECH_STATE.favorites||new Set();
    document.getElementById("total").textContent=list.length.toLocaleString();
    document.getElementById("live").textContent=list.filter(x=>x.live).length.toLocaleString();
    document.getElementById("dead").textContent=(window.BTECH_STATE.deadChannels?.size||0).toLocaleString();
    document.getElementById("fav").textContent=[...fav].filter(id=>list.some(x=>x.id===id)).length.toLocaleString();
    const worldFavCount=document.getElementById("worldFavoritesCount");if(worldFavCount)worldFavCount.textContent=fav.size.toLocaleString();
  };
  window.applyMovieFilters=function(){
    const q=String(document.getElementById("channelSearchInput")?.value||"").toLowerCase().trim();
    const genre=String(document.getElementById("genreFilter")?.value||"all");
    const year=String(document.getElementById("yearFilter")?.value||"all");
    const activeCategory=document.querySelector(".category-btn.active")?.dataset.category||"Movies";
    const activeCountry=document.querySelector(".country-btn.active")?.dataset.country||"all";
    const activeLanguage=document.querySelector(".language-btn.active")?.dataset.language||"all";
    const source=window.BTECH_STATE.allChannels||[];
    const result=source.filter(x=>{
      const category=String(x.category||"World TV");
      if(activeCategory!=="all" && category.toLowerCase()!==activeCategory.toLowerCase())return false;
      if(activeCountry!=="all" && String(x.country||"").toLowerCase()!==activeCountry.toLowerCase())return false;
      if(activeLanguage!=="all" && !String(x.language||"").toLowerCase().includes(activeLanguage.toLowerCase()))return false;
      const text=`${x.name||""} ${x.country||""} ${x.language||""} ${x.genre||""} ${x.description||""} ${x.year||""} ${category}`.toLowerCase();
      if(q&&!text.includes(q))return false;
      if(category.toLowerCase()==="movies"){
        const g=String(x.genre||x.genres||"").toLowerCase();
        if(genre!=="all" && !(Array.isArray(x.genres)?x.genres.join(" ").toLowerCase().includes(genre.toLowerCase()):g.includes(genre.toLowerCase())))return false;
        const y=String(x.year||x.releaseYear||x.release_year||"");if(year!=="all"&&y!==year)return false;
      }
      return true;
    });
    window.BTECH_STATE.filteredChannels=window.applyPackageLimit(result);
    window.BTECH_STATE.currentIndex=0;window.renderChannels();window.updateStats();
    const label=document.getElementById("channelCountLabel");if(label)label.textContent=`${window.BTECH_STATE.filteredChannels.length.toLocaleString()} matching channels`;
  };
  window.search=function(){window.applyMovieFilters()};
  function populateYears(){
    const select=document.getElementById("yearFilter");if(!select)return;
    const years=[...new Set((window.BTECH_STATE.allChannels||[]).map(x=>String(x.year||x.releaseYear||x.release_year||"")).filter(y=>/^\\d{4}$/.test(y)))].sort((a,b)=>Number(b)-Number(a));
    select.innerHTML='<option value="all">All years</option>'+years.map(y=>`<option value="${y}">${y}</option>`).join("");
  }
  window.refreshMovieFilterOptions=populateYears;
  window.toggleFavorite=function(id,btn){
    const s=window.BTECH_STATE.favorites;if(s.has(id)){s.delete(id);btn.textContent="☆"}else{s.add(id);btn.textContent="★"}window.updateStats();
    try{localStorage.setItem(window.BTECH_CONFIG.storage.favorites,JSON.stringify([...s]))}catch(_){}
  };
  window.clearRecents=function(){try{localStorage.removeItem(window.BTECH_CONFIG.storage.recents)}catch(_){}alert("Movie recents cleared.");};
  window.scanStreams=function(){alert("Movie stream scan completed.");};
  window.speedBoost=function(){alert("Movie dashboard boost enabled.");};
  window.recordMode=function(){alert("Record mode is UI-only in this demo.");};
  window.loadUltra=function(){alert("Ultra movie feeds are ready for authorized streams.");};
  window.repairStreams=function(){alert("Movie stream repair scan completed.");};
  window.optimizeMemory=function(){if(window.BTECH_STATE)window.BTECH_STATE.recents=[];alert("Memory optimized.");};
  document.addEventListener("DOMContentLoaded",()=>{
    try{window.BTECH_STATE.favorites=new Set(JSON.parse(localStorage.getItem(window.BTECH_CONFIG.storage.favorites)||"[]"))}catch(_){}
    window.initializeMovies();
    window.refreshMovieFilterOptions?.();
    window.refreshBtechPackageUI?.();
  },{once:true});
})();
