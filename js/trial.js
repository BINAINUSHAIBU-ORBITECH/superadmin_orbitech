"use strict";
(function(){
  const C=window.BTECH_CONFIG, K=C.storage.trial; let id=null,end=0,expired=false;
  const el=()=>document.getElementById("trialTimer");
  const fmt=s=>`${String(Math.floor(Math.max(0,s)/60)).padStart(2,"0")}:${String(Math.max(0,s)%60).padStart(2,"0")}`;
  const display=s=>{const e=el();if(e)e.innerHTML=`FREE TRIAL <strong>${fmt(Math.ceil(s))}</strong>`;};
  function save(){try{localStorage.setItem(K,JSON.stringify({endTime:end,expired}))}catch(_){}}
  function expire(){if(expired)return;expired=true;display(0);save();clearInterval(id);id=null;window.openPackageSelector?.();}
  function tick(){if(expired)return;const r=Math.ceil((end-Date.now())/1000);if(r<=0)expire();else display(r);}
  function start(){
    clearInterval(id);
    if(window.BTECH_PACKAGE_ACCESS?.isPackageActive()){display(0);return;}
    let data=null;try{data=JSON.parse(localStorage.getItem(K)||"null")}catch(_){}
    if(!data||!Number(data.endTime)||Number(data.endTime)<=Date.now()){
      end=Date.now()+(Number(C.trialSeconds)||180)*1000;expired=false;save();
    }else{end=Number(data.endTime);expired=!!data.expired;}
    if(expired||end<=Date.now()){expire();return;}
    tick();id=setInterval(tick,250);
  }
  window.BTECH_TRIAL={start,stop:()=>clearInterval(id),reset:()=>{localStorage.removeItem(K);expired=false;start()},getRemaining:()=>Math.max(0,Math.ceil((end-Date.now())/1000)),isExpired:()=>expired};
  document.addEventListener("DOMContentLoaded",start,{once:true});
})();
