"use strict";
(function(){
  const key=window.BTECH_CONFIG.storage.activePackage;
  function getActivePackage(){try{const p=JSON.parse(localStorage.getItem(key)||"null");return p&&Number(p.expiryDate)>Date.now()?p:null;}catch(_){return null;}}
  window.BTECH_PACKAGE_ACCESS=Object.freeze({
    getActivePackage,
    isPackageActive:()=>!!getActivePackage(),
    getChannelLimit:()=>Math.max(1,Number(getActivePackage()?.channels)||500),
    canAccessChannel:i=>Number.isInteger(i)&&i>=0&&i<Math.max(1,Number(getActivePackage()?.channels)||500),
    savePackage:p=>{try{localStorage.setItem(key,JSON.stringify(p));return true;}catch(_){return false;}},
    clearPackage:()=>{try{localStorage.removeItem(key)}catch(_){}},
    getRemainingTime:()=>Math.max(0,Number(getActivePackage()?.expiryDate)-Date.now()),
    getRemainingDays:()=>Math.ceil(Math.max(0,Number(getActivePackage()?.expiryDate)-Date.now())/86400000)
  });
})();
