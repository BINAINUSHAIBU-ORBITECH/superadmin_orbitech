/* Movie playlists, favorites and lightweight local recommendations */
"use strict";
(function(){
  const FAV_KEY="btech_movies_favorites_v1", PLAY_KEY="btech_movies_playlist_v1", HIST_KEY="btech_movie_watch_history_v1";
  const get=(key, fallback)=>{try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback))}catch(_){return fallback}};
  const set=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch(_){}};
  const all=()=>window.BTECH_STATE?.allChannels||[];
  const movie=x=>String(x?.category||"").toLowerCase()==="movies";
  const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const id=x=>String(x?.id??x?.stream??x?.name??"");
  const find=idv=>all().find(x=>id(x)===String(idv));
  const favorites=()=>get(FAV_KEY,[]);
  const playlist=()=>get(PLAY_KEY,[]);
  function title(text,help,items,kind){
    const overlay=document.getElementById("movieCollectionOverlay"),heading=document.getElementById("movieCollectionTitle"),desc=document.getElementById("movieCollectionHelp"),list=document.getElementById("movieCollectionList");
    if(!overlay||!heading||!desc||!list)return;
    heading.textContent=text;desc.textContent=help;
    list.innerHTML=items.length?items.map((x,i)=>{
      const itemId=id(x),fav=favorites().includes(itemId),queued=playlist().includes(itemId);
      return `<div class="watch-history-item movie-collection-item"><div class="collection-main"><div class="collection-title"><strong>${esc(x.name||"Untitled movie")}</strong><small>${esc([x.year||x.releaseYear,x.genre,x.country].filter(Boolean).join(" · ")||"Movie")}</small></div></div><div class="collection-actions"><button class="primary" data-action="play" data-id="${esc(itemId)}">Play</button><button class="${fav?"active":""}" data-action="fav" data-id="${esc(itemId)}">${fav?"★ Saved":"☆ Favorite"}</button><button class="${queued?"active":""}" data-action="queue" data-id="${esc(itemId)}">${queued?"✓ Queued":"+ Playlist"}</button></div></div>`;
    }).join(""):'<p>This collection is empty. Browse the movie library and add some titles.</p>';
    list.querySelectorAll("button[data-action]").forEach(b=>b.addEventListener("click",()=>{
      const target=find(b.dataset.id);if(!target)return;
      if(b.dataset.action==="play"){hideMovieCollection();play(target)}
      if(b.dataset.action==="fav"){toggleFavorite(target);title(text,help,items,kind)}
      if(b.dataset.action==="queue"){toggleQueue(target);title(text,help,items,kind)}
    }));
    overlay.hidden=false;
  }
  function play(target){
    const filtered=window.BTECH_STATE?.filteredChannels||[];
    let index=filtered.findIndex(x=>id(x)===id(target));
    if(index<0){window.BTECH_STATE.filteredChannels=[target,...filtered];index=0;window.renderChannels?.()}
    window.playChannel?.(index);
  }
  function toggleFavorite(x){
    const key=id(x),a=favorites();set(FAV_KEY,a.includes(key)?a.filter(v=>v!==key):[key,...a]);
  }
  function toggleQueue(x){
    const key=id(x),a=playlist();set(PLAY_KEY,a.includes(key)?a.filter(v=>v!==key):[...a,key]);
  }
  window.hideMovieCollection=()=>{const el=document.getElementById("movieCollectionOverlay");if(el)el.hidden=true};
  window.showFavorites=()=>{
    const items=favorites().map(find).filter(Boolean);
    title("★ Favorite Movies","Your saved favorites are stored in this browser.",items,"favorites");
  };
  window.showMoviePlaylist=()=>{
    const items=playlist().map(find).filter(Boolean);
    title("☷ Movie Playlist","Queue titles to build your own movie session.",items,"playlist");
  };
  window.playMoviePlaylist=()=>{
    const items=playlist().map(find).filter(Boolean).filter(movie);
    if(!items.length){alert("Add movies to your playlist first.");return}
    window.BTECH_STATE.filteredChannels=items;window.BTECH_STATE.currentIndex=0;
    window.renderChannels?.();window.hideMovieCollection();window.playChannel?.(0);
  };
  window.clearMoviePlaylist=()=>{if(!confirm("Clear your movie playlist?"))return;set(PLAY_KEY,[]);window.showMoviePlaylist()};
  window.toggleMovieFavorite=(idv)=>{
    const target=find(idv);if(target)toggleFavorite(target);
  };
  window.isMovieFavorite=(idv)=>favorites().includes(String(idv));
  window.addMovieToPlaylist=(idv)=>{
    const target=find(idv);if(target)toggleQueue(target);
  };
  // Insert lightweight recommendations based on shared genre/category metadata.
  window.renderMovieRecommendations=()=>{
    const host=document.querySelector(".channel-wrapper")||document.getElementById("channelList");
    if(!host||document.getElementById("movieRecommendationStrip"))return;
    const watched=Object.values(get(HIST_KEY,{})).sort((a,b)=>(b.watchedAt||0)-(a.watchedAt||0));
    if(!watched.length)return;
    const latest=watched[0],seed=find(latest.id)||latest;
    const seedGenre=String(seed.genre||seed.genres||"").toLowerCase().split(/[;,/]/)[0].trim();
    const recs=all().filter(x=>movie(x)&&id(x)!==id(seed)&&(!seedGenre||String(x.genre||x.genres||"").toLowerCase().includes(seedGenre))).slice(0,5);
    if(!recs.length)return;
    const section=document.createElement("section");section.id="movieRecommendationStrip";section.className="recommendation-strip";
    section.innerHTML='<h3>Recommended for you</h3><div class="recommendation-buttons">'+recs.map(x=>`<button type="button" data-rec-id="${esc(id(x))}">${esc(x.name||"Movie")}</button>`).join("")+'</div>';
    recs.forEach(x=>{const b=[...section.querySelectorAll("[data-rec-id]")].find(n=>n.dataset.recId===id(x));b?.addEventListener("click",()=>play(x))});
    host.parentNode?.insertBefore(section,host);
  };
  document.addEventListener("DOMContentLoaded",()=>{
    document.getElementById("movieCollectionOverlay")?.addEventListener("click",e=>{if(e.target.id==="movieCollectionOverlay")window.hideMovieCollection()});
    document.addEventListener("keydown",e=>{if(e.key==="Escape")window.hideMovieCollection()});
  },{once:true});
  const previousRender=window.renderChannels;
  if(typeof previousRender==="function"){
    window.renderChannels=function(){const r=previousRender.apply(this,arguments);window.renderMovieRecommendations?.();return r};
  }
})();