"use strict";
(function(){
  const C=window.BTECH_CONFIG, key=C.storage.activePackage; let selected=null;
  const $=id=>document.getElementById(id), list=()=>C.packages||[];
  const money=n=>`$${Number(n).toFixed(2)}`;
  function populate(){const s=$("packageSelect");if(!s)return;s.innerHTML='<option value="">Select Package</option>'+list().map(p=>`<option value="${p.id}">${p.channels.toLocaleString()} Channels — ${money(p.price)}</option>`).join("");}
  function details(p){const d=$("selectedPackageDetails");if(!d)return;if(!p){d.hidden=true;return;}$("selectedPackageName").textContent=`${p.channels.toLocaleString()} Channels`;$("selectedPackageChannels").textContent=p.channels.toLocaleString();$("selectedPackagePrice").textContent=money(p.price);$("selectedPackageValidity").textContent=`${C.packageValidityDays} Days`;d.hidden=false;}
  function button(){ $("activatePackageBtn").disabled=!selected||!$("activationName")?.value.trim()||!$("activationEmail")?.value.trim()||!$("activationPhone")?.value.trim(); }
  function open(){const o=$("packageSelectorOverlay");if(!o)return;o.hidden=false;populate();}
  window.openPackageSelector=open;
  function activate(){
    const name=$("activationName").value.trim(),email=$("activationEmail").value.trim(),phone=$("activationPhone").value.trim();
    if(!selected||!name||!email||!phone)return;
    const now=Date.now(), days=C.packageValidityDays, p={id:selected.id,name:`${selected.channels.toLocaleString()} Channels`,channels:selected.channels,price:selected.price,currency:C.currency,duration:days,customer:{name,email,phone},activationDate:now,expiryDate:now+days*86400000,activationType:"DEMO"};
    try{localStorage.setItem(key,JSON.stringify(p));localStorage.setItem(C.storage.subscription,JSON.stringify(p));localStorage.removeItem(C.storage.trial)}catch(e){$("activationMessage").textContent="Could not save activation.";return;}
    $("packageSelectorOverlay").hidden=true; showReceipt(p); window.refreshPackageChannels?.(); window.refreshBtechPackageUI?.();
  }
  function showReceipt(p){
    $("receiptName").textContent=p.customer.name;$("receiptEmail").textContent=p.customer.email;$("receiptPhone").textContent=p.customer.phone;
    $("receiptPackage").textContent=p.name;$("receiptChannels").textContent=p.channels.toLocaleString();$("receiptPrice").textContent=`${p.currency} ${p.price.toFixed(2)}`;
    $("receiptValidity").textContent=`${p.duration} Days`;$("receiptActivationDate").textContent=new Date(p.activationDate).toLocaleString();$("receiptExpiryDate").textContent=new Date(p.expiryDate).toLocaleString();$("receiptType").textContent=p.activationType;$("activationReceiptOverlay").hidden=false;
  }
  function refresh(){const p=window.BTECH_PACKAGE_ACCESS?.getActivePackage();$("subscriptionStatus").textContent=p?`${p.channels.toLocaleString()} CHANNELS • ${window.BTECH_PACKAGE_ACCESS.getRemainingDays()} DAYS`:"FREE TRIAL";}
  document.addEventListener("DOMContentLoaded",()=>{
    populate();$("packageSelect")?.addEventListener("change",e=>{selected=list().find(p=>p.id===e.target.value)||null;details(selected);button();});
    ["activationName","activationEmail","activationPhone"].forEach(id=>$(id)?.addEventListener("input",button));
    $("activatePackageBtn")?.addEventListener("click",activate);$("continueToDashboardBtn")?.addEventListener("click",()=>$("activationReceiptOverlay").hidden=true);
    refresh();
  });
  window.refreshBtechPackageUI=refresh;
})();
