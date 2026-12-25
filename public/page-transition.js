/* Shared page dock: slide the selection first, then fade only the page content.
   Never interpolate the position of the fixed dock in a browser snapshot. */
(()=>{
'use strict';
const key='yuihhh_page_transition_v2',root=document.documentElement;
// iPadOS Safari identifies as Mac when requesting the desktop site.
if(/iPad/i.test(navigator.userAgent)||(/Mac/i.test(navigator.platform||'')&&navigator.maxTouchPoints>1))root.classList.add('yui-ipad');
const calm=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('yuihhh_calm_motion_v1')==='true'}catch{return matchMedia('(prefers-reduced-motion: reduce)').matches}};
let leaving=false;
try{
 const record=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key);
 if(record&&record.path===location.pathname&&Date.now()-record.at<5000){
  window.yuiDockArrivalUntil=performance.now()+850;
  if(!calm())root.classList.add('yui-page-entering');
 }
}catch{}
if(calm())root.classList.add('yui-page-calm');
function select(dock,link){
 if(!dock||!link)return;
 const mark=dock.querySelector('#dock-indicator');
 for(const a of dock.querySelectorAll('[data-dock-page]'))a.setAttribute('aria-current',String(a===link));
 if(mark&&link.offsetWidth){mark.style.width=link.offsetWidth+'px';mark.style.transform='translate3d('+link.offsetLeft+'px,0,0)';mark.style.opacity='1'}
}
function navigate(href){
 if(leaving)return;
 const dest=new URL(href,location.href);if(dest.origin!==location.origin)return location.assign(dest.href);
 if(dest.pathname===location.pathname&&dest.search===location.search&&dest.hash===location.hash)return;
 const dock=document.getElementById('floating-dock'),target=[...dock?.querySelectorAll('[data-dock-page]')||[]].find(a=>new URL(a.href,location.href).pathname===dest.pathname);
 leaving=true;window.yuiDockSwitching=true;
 try{sessionStorage.setItem(key,JSON.stringify({path:dest.pathname,at:Date.now()}))}catch{}
 if(calm()){select(dock,target);location.assign(dest.href);return}
 const wasCollapsed=dock?.classList.contains('is-collapsed');
 if(wasCollapsed)dock.querySelector('#dock-orb')?.click();
 const slide=()=>{select(dock,target);root.classList.add('yui-page-leaving');setTimeout(()=>location.assign(dest.href),265)};
 // Give an intentionally collapsed orb time to expand on the originating page.
 if(wasCollapsed)setTimeout(slide,490);else slide();
}
window.yuiNavigatePage=navigate;
document.addEventListener('click',e=>{
 const a=e.target.closest?.('#floating-dock a[data-dock-page]');
 if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();navigate(a.href);
});
window.addEventListener('pageshow',e=>{
 const wasLeaving=leaving;leaving=false;window.yuiDockSwitching=false;root.classList.remove('yui-page-leaving');
 if(wasLeaving||e.persisted){const dock=document.getElementById('floating-dock'),active=dock?.querySelector('[data-dock-page="'+dock.dataset.currentPage+'"]');select(dock,active)}
 setTimeout(()=>root.classList.remove('yui-page-entering'),400);
});
})();
