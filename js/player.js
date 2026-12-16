/* ORBITECH-TV WORLD — resilient playback and continuous queue */
"use strict";
(function(){
  let hls=null, recoveryAttempts=0, recoveryTimer=null, lastStream="", endedAdvancePending=false;
  const video=()=>document.getElementById("video");
  const status=(message)=>{
    const el=document.getElementById("channelCountLabel");
    if(el)el.textContent=message;
  };
  function teardown(){
    if(recoveryTimer){clearTimeout(recoveryTimer);recoveryTimer=null}
    if(hls){try{hls.destroy()}catch(_){}hls=null}
  }
  const HISTORY_KEY="btech_movie_watch_history_v1";
  function getHistory(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||"{}")}catch(_){return {}}}
  function saveProgress(){
    const v=video(),ch=window.BTECH_STATE?.currentChannel;if(!v||!ch||!ch.id)return;
    try{
      const history=getHistory(),old=history[ch.id]||{};
      history[ch.id]={...old,id:ch.id,name:ch.name,stream:ch.stream,watchedAt:Date.now(),
        positionSeconds:Number.isFinite(v.currentTime)?v.currentTime:0,
        durationSeconds:Number.isFinite(v.duration)?v.duration:(Number(ch.durationSeconds)||0),
        country:ch.country||"",language:ch.language||"",genre:ch.genre||"",year:ch.year||ch.releaseYear||""};
      localStorage.setItem(HISTORY_KEY,JSON.stringify(history));
    }catch(_){}
  }
  function remember(ch){
    try{
      const key=window.BTECH_CONFIG.storage.recents;
      const rec=JSON.parse(localStorage.getItem(key)||"[]").filter(x=>x!==ch.id);
      rec.unshift(ch.id);localStorage.setItem(key,JSON.stringify(rec.slice(0,50)));
    }catch(_){}
    saveProgress();
  }
  window.resumeLastMovie=function(){
    const entries=Object.values(getHistory()).sort((a,b)=>(b.watchedAt||0)-(a.watchedAt||0));
    const entry=entries.find(x=>x.stream);
    if(!entry){alert("No recently watched movie to resume yet.");return}
    const list=window.BTECH_STATE.allChannels||[];
    let index=list.findIndex(x=>x.id===entry.id);
    if(index<0){
      const restored={...entry,category:"Movies",live:true,logo:entry.logo||""};
      window.BTECH_STATE.allChannels=[restored,...list];index=0;
      window.renderChannels?.();
    }
    const q=String(document.getElementById("channelSearchInput")?.value||"");
    if(typeof window.search==="function"){const searchInput=document.getElementById("channelSearchInput");if(searchInput)searchInput.value="";window.search("")}
    const filtered=window.BTECH_STATE.filteredChannels||[];
    let fi=filtered.findIndex(x=>x.id===entry.id);
    if(fi<0){window.BTECH_STATE.filteredChannels=[entry,...filtered];fi=0;window.renderChannels?.()}
    window.playChannel(fi);
    const v=video(),pos=Number(entry.positionSeconds)||0;
    if(v&&pos>5){const restore=()=>{try{if(Number.isFinite(v.duration)&&pos<v.duration-3)v.currentTime=pos}catch(_){}v.removeEventListener("loadedmetadata",restore)};v.addEventListener("loadedmetadata",restore)}
  };
  window.showWatchHistory=function(){
    const overlay=document.getElementById("watchHistoryOverlay"),list=document.getElementById("watchHistoryList");
    if(!overlay||!list)return;
    const entries=Object.values(getHistory()).sort((a,b)=>(b.watchedAt||0)-(a.watchedAt||0));
    list.innerHTML=entries.length?entries.map((x,i)=>`<div class="watch-history-item"><div><strong>${String(x.name||"Untitled movie").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}</strong><small>${Math.floor((Number(x.positionSeconds)||0)/60)} min watched${x.durationSeconds?` · ${Math.floor(x.durationSeconds/60)} min total`:""}${x.year?` · ${x.year}`:""}</small></div><button type="button" data-history-id="${String(x.id).replace(/"/g,"&quot;")}">Resume</button></div>`).join(""):'<p>No watch history yet. Play a movie to start your history.</p>';
    list.querySelectorAll("[data-history-id]").forEach(btn=>btn.addEventListener("click",()=>{const id=btn.dataset.historyId;hideWatchHistory();const entries=Object.values(getHistory());const target=entries.find(x=>x.id===id);if(!target)return;const input=document.getElementById("channelSearchInput");if(input)input.value="";window.search?.("");let i=(window.BTECH_STATE.filteredChannels||[]).findIndex(x=>x.id===id);if(i<0){window.BTECH_STATE.filteredChannels=[target,...(window.BTECH_STATE.filteredChannels||[])];i=0}window.playChannel(i);const v=video(),pos=Number(target.positionSeconds)||0;if(v&&pos>5){const restore=()=>{try{if(Number.isFinite(v.duration)&&pos<v.duration-3)v.currentTime=pos}catch(_){}v.removeEventListener("loadedmetadata",restore)};v.addEventListener("loadedmetadata",restore)}}));
    overlay.hidden=false;
  };
  window.hideWatchHistory=function(){const e=document.getElementById("watchHistoryOverlay");if(e)e.hidden=true};
  window.clearWatchHistory=function(){if(!confirm("Clear all saved movie watch history?"))return;try{localStorage.removeItem(HISTORY_KEY)}catch(_){}window.showWatchHistory()};

  function playStream(ch, retry){
    const v=video();if(!v)return;
    teardown();endedAdvancePending=false;lastStream=String(ch.stream||"");recoveryAttempts=retry||0;
    v.pause();v.removeAttribute("src");v.load();
    const stream=lastStream,isHls=/\.m3u8($|[?#])/i.test(stream);
    const fail=()=>{
      if(recoveryAttempts<3){
        recoveryAttempts++;
        status(`Recovering stream (${recoveryAttempts}/3): ${ch.name}`);
        recoveryTimer=setTimeout(()=>playStream(ch,recoveryAttempts),250*recoveryAttempts);
      }else{
        status(`Playback unavailable: ${ch.name}. Skipping to next movie…`);
        recoveryTimer=setTimeout(()=>window.next(),250);
      }
    };
    v.onerror=fail;
    v.addEventListener("loadedmetadata",function selectEnglishTracks(){
      try{
        const audioTracks=v.audioTracks;
        if(audioTracks&&audioTracks.length){
          for(let i=0;i<audioTracks.length;i++){
            const t=audioTracks[i],lang=String(t.language||t.lang||t.label||"");
            if(/^(en|eng)([-_]|$)|english/i.test(lang)){audioTracks[i].enabled=true;break;}
          }
        }
        const tracks=v.textTracks;
        if(tracks&&tracks.length){
          for(let i=0;i<tracks.length;i++){
            const t=tracks[i],lang=String(t.language||t.label||"");
            if(/^(en|eng)([-_]|$)|english/i.test(lang)){t.mode="showing";break;}
          }
        }
      }catch(_){}
    },{once:true});
    if(isHls&&window.Hls&&window.Hls.isSupported()){
      hls=new Hls({enableWorker:true,manifestLoadingTimeOut:8000,levelLoadingTimeOut:10000,
        fragLoadingTimeOut:12000,manifestLoadingMaxRetry:2,levelLoadingMaxRetry:2,fragLoadingMaxRetry:2});
      hls.loadSource(stream);hls.attachMedia(v);
      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED,()=>{
        const tracks=hls.audioTracks||[];
        const idx=tracks.findIndex(t=>/^(en|eng)([-_]|$)|english/i.test(String(t.lang||t.name||"")));
        if(idx>=0)hls.audioTrack=idx;
      });
      hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED,()=>{
        const tracks=hls.subtitleTracks||[];
        const idx=tracks.findIndex(t=>/^(en|eng)([-_]|$)|english/i.test(String(t.lang||t.name||"")));
        if(idx>=0){hls.subtitleTrack=idx;hls.subtitleDisplay=true;}
      });
      hls.on(Hls.Events.MANIFEST_PARSED,()=>{
        // Prefer an English audio/subtitle track when the stream provides one.
        const audioTracks=hls.audioTracks||[];
        const englishAudio=audioTracks.findIndex(t=>/^(en|eng)([-_]|$)|english/i.test(String(t.lang||t.name||"")));
        if(englishAudio>=0)hls.audioTrack=englishAudio;
        const subtitleTracks=hls.subtitleTracks||[];
        const englishSub=subtitleTracks.findIndex(t=>/^(en|eng)([-_]|$)|english/i.test(String(t.lang||t.name||"")));
        if(englishSub>=0){hls.subtitleTrack=englishSub;hls.subtitleDisplay=true;}
        v.muted=true;
        v.play().catch(()=>{});
      });
      hls.on(Hls.Events.ERROR,(_event,data)=>{
        if(data&&data.fatal){
          if(data.type===Hls.ErrorTypes.NETWORK_ERROR)fail();
          else if(data.type===Hls.ErrorTypes.MEDIA_ERROR)hls.recoverMediaError();
          else fail();
        }
      });
    }else{v.src=stream;v.load();v.play().catch(()=>{});}
  }
  window.playChannel=function(index){
    const list=window.BTECH_STATE.filteredChannels||[];
    if(!list[index])return;
    const ch=list[index];
    try{const admin=JSON.parse(localStorage.getItem('orbitech-admin-state-v1')||'{}');const state=admin.channelStates?.[ch.id]?.status||'active';if(state!=='active'){window.alert('This channel is currently '+state+' by the administrator.');return;}if(admin.settings?.maintenanceMode){window.alert('ORBITECH is temporarily under maintenance.');return;}}catch(_){}
    window.BTECH_STATE.currentIndex=index;window.BTECH_STATE.currentChannel=ch;
    const num=document.getElementById("btechPlayerChannelNumber");
    const name=document.getElementById("btechPlayerChannelName");
    if(num)num.textContent=`MOVIE ${String(index+1).padStart(3,"0")}`;
    if(name)name.textContent=` ${ch.name}`;
    const v=video();if(v){v.muted=true;v.autoplay=true;}
    playStream(ch,0);remember(ch);
  };
  window.next=()=>{
    const n=window.BTECH_STATE.filteredChannels?.length||0;
    if(n)window.playChannel(((window.BTECH_STATE.currentIndex||0)+1)%n);
  };
  window.prev=()=>{
    const n=window.BTECH_STATE.filteredChannels?.length||0;
    if(n)window.playChannel(((window.BTECH_STATE.currentIndex||0)-1+n)%n);
  };
  window.toggleMute=()=>{const v=video();if(v)v.muted=!v.muted};
  window.toggleFullscreen=()=>{const el=document.getElementById("btechPlayerContainer");if(!document.fullscreenElement)el?.requestFullscreen?.();else document.exitFullscreen?.()};
  window.togglePiP=async()=>{const v=video();try{if(document.pictureInPictureElement)await document.exitPictureInPicture();else if(v?.requestPictureInPicture)await v.requestPictureInPicture()}catch(e){console.warn(e)}};
  document.addEventListener("DOMContentLoaded",()=>{
    const v=video();if(!v)return;
    // End-of-film event advances through the currently filtered queue.
    v.addEventListener("timeupdate",()=>{if(!v.paused)saveProgress()});
    v.addEventListener("ended",()=>{
      if(endedAdvancePending)return;
      endedAdvancePending=true;
      saveProgress();status("Movie finished — loading next channel…");
      // Advance only after the active media item has genuinely ended.
      window.next();
    });
    window.addEventListener("beforeunload",saveProgress);
    document.addEventListener("keydown",e=>{if(e.key==="Escape")window.hideWatchHistory?.()});
    document.getElementById("watchHistoryOverlay")?.addEventListener("click",e=>{if(e.target.id==="watchHistoryOverlay")window.hideWatchHistory()});
    v.addEventListener("playing",()=>{recoveryAttempts=0;status("Playing: "+(window.BTECH_STATE.currentChannel?.name||"movie"))});
    v.addEventListener("waiting",()=>status("Buffering movie…"));
    v.addEventListener("stalled",()=>{if(lastStream)status("Stream stalled — attempting recovery…")});
  },{once:true});
})();
