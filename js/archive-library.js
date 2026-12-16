/* BTECH-TV additional feature-film discovery.
   Loads real Internet Archive records at runtime; only records with a declared runtime
   >= 60 minutes and a direct video file are added as playable entries. */
"use strict";
(function(){
  const TARGET=6000, MIN_SECONDS=3600, PAGE_SIZE=100;
  const API="https://archive.org/advancedsearch.php";
  const seen=new Set();
  const state=()=>window.BTECH_STATE;
  const runtimeSeconds=value=>{
    if(value==null)return 0;
    const s=String(value).trim();
    if(/^\d+(\.\d+)?$/.test(s)) return Number(s);
    const parts=s.split(":").map(Number);
    if(parts.some(n=>!Number.isFinite(n)))return 0;
    return parts.reduce((n,v)=>n*60+v,0);
  };
  const safeText=v=>String(v||"").replace(/\s+/g," ").trim();
  async function getJSON(url){
    const r=await fetch(url,{mode:"cors",credentials:"omit"});
    if(!r.ok)throw new Error("Archive catalog request failed");
    return r.json();
  }
  async function details(identifier){
    try{
      const data=await getJSON("https://archive.org/metadata/"+encodeURIComponent(identifier));
      const meta=data.metadata||{};
      const seconds=runtimeSeconds(meta.runtime||meta.length||"");
      if(seconds<MIN_SECONDS)return null;
      const files=Array.isArray(data.files)?data.files:[];
      const file=files.find(f=>/\.(mp4|m4v|webm|ogv)$/i.test(f.name||"") &&
        !/sample|trailer|preview|thumb|poster/i.test(f.name||"") &&
        Number(f.size||0)>1000000);
      if(!file)return null;
      const title=safeText(meta.title);
      if(!title)return null;
      const encodedPath=String(file.name).split("/").map(encodeURIComponent).join("/");
      return {
        id:"ia-"+identifier, name:title, country:"Public-domain / open archive",
        countryCode:"IA", flag:"🌍", language:safeText(meta.language)||"Not specified",
        category:"Movies", year:Number(meta.year)||null, durationSeconds:seconds,
        durationLabel:Math.floor(seconds/3600)+"h "+String(Math.floor((seconds%3600)/60)).padStart(2,"0")+"m",
        license:safeText(meta.licenseurl||meta.license||"Check item rights"),
        source:"Internet Archive", sourceUrl:"https://archive.org/details/"+encodeURIComponent(identifier),
        stream:"https://archive.org/download/"+encodeURIComponent(identifier)+"/"+encodedPath,
        logo:"https://dummyimage.com/640x360/111827/ffffff&text="+encodeURIComponent(title.slice(0,45)),
        live:true, streamType:"mp4"
      };
    }catch(_){return null}
  }
  let running=false;
  async function run(){
    if(running)return window.BTECH_ARCHIVE_MOVIES_STATUS||null;
    running=true;
    const label=document.getElementById("channelCountLabel");
    if(label)label.textContent="Loading additional feature films…";
    let added=0, examined=0;
    // Several open/archive collections widen discovery without changing the dashboard.
    const searches=[
      'mediatype:movies AND collection:feature_films',
      'mediatype:movies AND collection:opensource_movies',
      'mediatype:movies AND collection:classic_tv',
      'mediatype:movies AND (subject:film OR subject:cinema OR subject:documentary)'
    ];
    for(const q of searches){
      if(added>=TARGET)break;
      for(let page=1;page<=40 && added<TARGET;page++){
        let docs=[];
        try{
          const url=API+"?q="+encodeURIComponent(q)+"&fl[]="+encodeURIComponent("identifier")+
            "&fl[]="+encodeURIComponent("title")+"&rows="+PAGE_SIZE+"&page="+page+"&output=json";
          const result=await getJSON(url);
          docs=result.response?.docs||[];
          if(!docs.length)break;
        }catch(_){break}
        const fresh=docs.filter(d=>d.identifier&&!seen.has(d.identifier));
        fresh.forEach(d=>seen.add(d.identifier));
        if(!fresh.length)continue;
        for(let i=0;i<fresh.length;i+=8){
          const batch=await Promise.all(fresh.slice(i,i+8).map(d=>details(d.identifier)));
          examined+=batch.length;
          const valid=batch.filter(Boolean);
          if(valid.length){
            const s=state();
            for(const movie of valid){
              if(added>=TARGET)break;
              if(s.allChannels.some(x=>x.id===movie.id))continue;
              s.allChannels.push(movie);added++;
            }
            const query=document.getElementById("channelSearchInput")?.value||"";
            if(query)window.search(query);
            else {
              const activeCountry=document.querySelector(".country-btn.active")?.dataset.country;
              const activeCategory=document.querySelector(".category-btn.active")?.dataset.category;
              let visible=s.allChannels.filter(x=>x.category==="Movies");
              if(activeCountry && activeCountry!=="All" && activeCountry!=="Public-domain / open archive") visible=visible.filter(x=>x.country===activeCountry);
              if(activeCategory && activeCategory!=="Movies")visible=[];
              s.filteredChannels=window.applyPackageLimit(visible);
              window.renderChannels?.();window.updateStats?.();
            }
          }
          if(label)label.textContent=`${added.toLocaleString()} additional qualifying films found · checked ${examined.toLocaleString()}`;
          if(added>=TARGET)break;
        }
      }
    }
    if(label)label.textContent=`${added.toLocaleString()} additional 60+ minute playable films verified${added<TARGET?" · archive availability varies":""}`;
    window.BTECH_ARCHIVE_MOVIES_STATUS={target:TARGET,added,examined};
    running=false;
    return window.BTECH_ARCHIVE_MOVIES_STATUS;
  }
  window.loadAdditionalFeatureFilms=run;
  window.retryAdditionalFeatureFilms=()=>{running=false;return run()};
  document.addEventListener("DOMContentLoaded",()=>{setTimeout(run,1200)},{once:true});
})();