"use strict";
(function(){
  function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
  window.getBtechChannelLimit=function(){
    return window.BTECH_PACKAGE_ACCESS?.isPackageActive()
      ? window.BTECH_PACKAGE_ACCESS.getChannelLimit() : 500;
  };
  window.applyPackageLimit=function(list){
    const source=Array.isArray(list)?list:[];
    let admin={};try{admin=JSON.parse(localStorage.getItem('orbitech-admin-state-v1')||'{}')}catch(_){}
    const settings=admin.settings||{},states=admin.channelStates||{};
    return source.filter(ch=>{
      if(settings.liveCatalog===false && String(ch.category||'').toLowerCase()!=='movies')return false;
      if(settings.moviesEnabled===false && String(ch.category||'').toLowerCase()==='movies')return false;
      const status=states[ch.id]?.status||'active';return status==='active';
    }).slice(0,getBtechChannelLimit());
  };

  function countryFlag(ch){
    if(ch?.flag) return ch.flag;
    const code=String(ch?.countryCode||'').trim().toUpperCase();
    if(/^[A-Z]{2}$/.test(code)) return String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0)));
    return '🌐';
  }
  window.renderChannels=function(){
    const grid=document.getElementById("grid"), label=document.getElementById("channelCountLabel");
    const list=window.BTECH_STATE.filteredChannels||[];
    if(label) label.textContent=`${list.length.toLocaleString()} channels`;
    if(!grid)return;
    grid.innerHTML=list.map((ch,i)=>`
      <article class="channel-card" data-index="${i}">
        <div class="card-media">
          <img src="${esc(ch.logo || ("https://dummyimage.com/240x160/111827/ffffff&text="+encodeURIComponent(ch.name||"ORBITECH")))}"
               alt="${esc((ch.name||"Channel")+" logo")}" loading="lazy"
               onerror="this.onerror=null;this.src='assets/btech-tv-world-channels.svg';this.classList.add('channel-logo-fallback')">
          <span class="movie-badge">${String(ch.category||"Movies").toUpperCase()==="MOVIES"?"🎬 MOVIE":"📡 "+esc(String(ch.category||"WORLD TV").toUpperCase())}</span>
        </div>
        <div class="channel-info">
          <strong>${esc(ch.name||"Untitled channel")}</strong>
          <span>${esc(countryFlag(ch))} ${esc(ch.country||"Worldwide")} · ${esc(ch.language||"Multilingual")}</span>
          ${ch.durationLabel?`<small class="movie-duration">⏱ ${esc(ch.durationLabel)} · 60+ min</small>`:""}
        </div>
        <button class="favorite-btn" data-fav="${esc(ch.id)}" aria-label="Favorite ${esc(ch.name||"channel")}" title="Add to favorites">☆</button>
      </article>`).join("");
    grid.querySelectorAll(".channel-card").forEach(card=>card.addEventListener("click",e=>{
      if(e.target.closest(".favorite-btn"))return;
      window.playChannel?.(Number(card.dataset.index));
    }));
    grid.querySelectorAll(".favorite-btn").forEach(btn=>btn.addEventListener("click",e=>{
      e.stopPropagation(); window.toggleFavorite?.(btn.dataset.fav,btn);
    }));
  };

  window.refreshPackageChannels=function(){
    const source=window.BTECH_STATE.allChannels||[];
    const current=window.BTECH_STATE.filteredChannels||source;
    window.BTECH_STATE.filteredChannels=current.slice(0,getBtechChannelLimit());
    renderChannels(); updateStats?.();
  };

  window.initializeMovies=function(){
    window.BTECH_STATE.allChannels=[...(window.BTECH_MOVIE_DATA||[])];
    window.BTECH_STATE.filteredChannels=window.applyPackageLimit(window.BTECH_STATE.allChannels);
    renderChannels(); updateStats?.();
    if(window.loadMovieChannels) window.loadMovieChannels();
  };
})();
