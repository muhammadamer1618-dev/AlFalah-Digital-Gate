/* AlFalah Rased: context-aware back link for teacher/supervisor service pages.
   Unified placement: top-right (RTL start), never overlapping the bottom-left designer credit.
   Skipped automatically when the unified navigation bar (#alfalahUnifiedBar) is mounted. */
(function(){
 "use strict";
 const current=String(location.pathname||"");
 if(/\/(?:teacher|supervisor-dashboard|admin|admin-login|student|executive-dashboard)\.html$/i.test(current))return;
 const sessionRole=(()=>{try{return String(sessionStorage.getItem("currentUserRole")||"").toLowerCase().trim()}catch(e){return ""}})();
 const localRole=(()=>{try{return String(localStorage.getItem("currentUserRole")||"").toLowerCase().trim()}catch(e){return ""}})();
 let role=sessionRole||localRole;
 if(role!=="teacher"&&role!=="supervisor"){
  try{
   const gate=JSON.parse(localStorage.getItem("alfalah.gate.session.v1")||"null");
   if(gate&&Number(gate.expiresAt)>Date.now())role=String(gate.rasedRole||"").toLowerCase().trim();
  }catch(e){}
 }
 if(role!=="teacher"&&role!=="supervisor")return;
 const target=role==="teacher"
  ?"https://rasededu.online/rased/teacher.html"
  :"https://rasededu.online/rased/supervisor-dashboard.html";
 const label=role==="teacher"?"العودة لبوابة المعلم":"العودة لبوابة المشرف";
 function init(){
  if(document.getElementById("alfalahUnifiedBar")||document.getElementById("rasedPortalBackHome"))return;
  if(document.body.classList.contains("rui-ready")||document.body.classList.contains("af-has-unified-bar"))return;
  const style=document.createElement("style");
  style.id="rasedPortalBackHomeStyle";
  style.textContent="#rasedPortalBackHome{position:fixed;top:max(12px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));z-index:9900;display:inline-flex;align-items:center;justify-content:center;gap:6px;max-width:calc(100vw - 28px);padding:8px 14px;border:1px solid #c9972c;border-radius:11px;background:#004c3f;color:#fff!important;text-decoration:none!important;font:700 12.5px Tajawal,Tahoma,Arial,sans-serif;box-shadow:0 6px 20px rgba(0,42,34,.2);direction:rtl;transition:background-color .18s ease,transform .18s ease}#rasedPortalBackHome:hover,#rasedPortalBackHome:focus-visible{background:#006653;transform:translateY(-1px);outline:2px solid #f0cf79;outline-offset:2px}@media(max-width:600px){#rasedPortalBackHome{top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));font-size:11.5px;padding:7px 11px}}@media print{#rasedPortalBackHome{display:none!important}}";
  document.head.appendChild(style);
  const link=document.createElement("a");link.id="rasedPortalBackHome";link.href=target;link.textContent="↩ "+label;link.setAttribute("aria-label",label);
  document.body.appendChild(link);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
