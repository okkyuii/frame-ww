/* One continuous clear lens. Keep mobile tabs pinned until the page itself ends. */
(()=>{
'use strict';
const nav=document.querySelector('.studio-nav'),header=document.getElementById('site-header'),dashboard=document.getElementById('dashboard'),dock=document.getElementById('floating-dock');
if(!nav||!header||!dashboard)return;
const marker=document.createElement('div');marker.className='studio-nav-marker';marker.setAttribute('aria-hidden','true');nav.before(marker);
const mobile=matchMedia('(max-width:650px)');
let timer=0,frame=0,pinned=false,lastTone=0;
const imageToneCache=new WeakMap();
function channel(n){n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}
function luma(rgb){return .2126*channel(rgb[0])+.7152*channel(rgb[1])+.0722*channel(rgb[2])}
function pictureLuma(img,x,y){
 const rect=img.getBoundingClientRect(),w=img.naturalWidth,h=img.naturalHeight;
 if(!img.complete||!w||!h||!rect.width||!rect.height)return null;
 let thumb=imageToneCache.get(img);
 const src=img.currentSrc||img.src;
 if(!thumb||thumb.src!==src){
  try{const canvas=document.createElement('canvas');canvas.width=canvas.height=24;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,24,24);thumb={src,data:ctx.getImageData(0,0,24,24).data};imageToneCache.set(img,thumb)}
  catch{imageToneCache.set(img,{src,data:null});return null}
 }
 if(!thumb.data)return null;
 let u=(x-rect.left)/rect.width,v=(y-rect.top)/rect.height;
 const style=getComputedStyle(img),fit=style.objectFit;
 if(fit==='cover'||fit==='contain'){
  const scale=fit==='cover'?Math.max(rect.width/w,rect.height/h):Math.min(rect.width/w,rect.height/h);
  const dw=w*scale,dh=h*scale,position=style.objectPosition.split(' ');
  const percent=value=>value?.endsWith('%')?parseFloat(value)/100:.5;
  u=(x-rect.left-(rect.width-dw)*percent(position[0]))/dw;
  v=(y-rect.top-(rect.height-dh)*percent(position[1]))/dh;
 }
 if(u<0||u>1||v<0||v>1)return null;
 const px=Math.min(23,Math.floor(u*24)),py=Math.min(23,Math.floor(v*24));let total=0,count=0;
 for(let iy=Math.max(0,py-1);iy<=Math.min(23,py+1);iy++)for(let ix=Math.max(0,px-1);ix<=Math.min(23,px+1);ix++){
  const i=(iy*24+ix)*4;total+=luma(thumb.data.subarray(i,i+3));count++;
 }
 return total/Math.max(1,count);
}
function backgroundLuma(x,y){
 const fallback=document.body.dataset.theme==='dark'?.055:.9;
 if(typeof document.elementsFromPoint!=='function')return fallback;
 const stack=document.elementsFromPoint(x,y).filter(el=>!nav.contains(el)&&!el.closest('#floating-dock,#custom-cursor,#site-header'));
 // Sample actual displayed photo pixels locally, not the site's foreground labels.
 for(const el of stack){
  if(el.tagName==='IMG'){const val=pictureLuma(el,x,y);return val===null?.12:val;}
  const bg=getComputedStyle(el).backgroundColor;
  const parts=bg.match(/[\d.]+/g)?.map(Number);
  if(parts&&parts.length>=3&&(parts.length===3||parts[3]>=.65))return luma(parts);
 }
 return fallback;
}
function contrastTone(control,box){
 if(!box.width||!box.height)return;
 const y=Math.max(1,Math.min(innerHeight-1,box.top+box.height/2));
 const values=[.15,.5,.85].map(f=>backgroundLuma(Math.max(1,Math.min(innerWidth-1,box.left+box.width*f)),y));
 const level=values.sort((a,b)=>a-b)[1];
 const threshold=control.dataset.glassTone==='dark'?.23:.19;
 const next=level<threshold?'dark':'light';
 if(control.dataset.glassTone!==next)control.dataset.glassTone=next;
}
function syncBottomTone(){
 if(!dock||dock.classList.contains('is-morphing')||window.yuiDockSwitching)return;
 const collapsed=dock.classList.contains('is-collapsed');
 const controls=collapsed?[dock.querySelector('#dock-orb')]:[...dock.querySelectorAll('[data-dock-page]')];
 for(const control of controls){
  if(!control)continue;
  const label=control.querySelector('.dock-page-label')||control;
  contrastTone(control,label.getBoundingClientRect());
 }
 const active=controls.find(control=>control?.getAttribute('aria-current')==='true')||controls[0];
 if(active?.dataset.glassTone&&dock.dataset.glassTone!==active.dataset.glassTone)dock.dataset.glassTone=active.dataset.glassTone;
}
function syncTone(force=false){
 const now=performance.now();if(!force&&now-lastTone<115)return;lastTone=now;
 syncBottomTone();
 const r=nav.getBoundingClientRect();if(!r.width||!r.height)return;
 for(const a of nav.querySelectorAll('a'))contrastTone(a,(a.querySelector('span')||a).getBoundingClientRect());
}
function measure(){
 frame=0;const headerEdge=mobile.matches?header.offsetHeight:header.getBoundingClientRect().bottom;
 const top=Math.max(0,headerEdge+12);
 nav.style.setProperty('--studio-nav-top',top+'px');
 if(dashboard.hidden){
  if(pinned){marker.after(nav);nav.classList.remove('is-pinned-mobile');marker.style.height='0px';pinned=false}
  syncTone();return;
 }
 const markerRect=marker.getBoundingClientRect();
 // Safari reports negative and over-max scroll during rubber-band. Never
 // unpin a section bar because of an elastic position beyond the page end.
 const pageScroller=document.scrollingElement||document.documentElement;
 const maxScroll=Math.max(0,pageScroller.scrollHeight-pageScroller.clientHeight);
 const atOrPastEnd=window.scrollY>=maxScroll-2&&maxScroll>0;
 const shouldPin=mobile.matches&&markerRect.width>0&&(markerRect.top<=top||(pinned&&(atOrPastEnd||markerRect.top<=top+24)));
 if(shouldPin){
  const width=Math.min(720,markerRect.width),left=markerRect.left+(markerRect.width-width)/2;
  nav.style.setProperty('--studio-nav-fixed-width',width+'px');nav.style.setProperty('--studio-nav-fixed-left',left+'px');
  if(!pinned){
   const height=nav.getBoundingClientRect().height,margin=parseFloat(getComputedStyle(nav).marginBottom)||0;
   marker.style.height=(height+margin)+'px';
   nav.classList.add('is-pinned-mobile');pinned=true;
   // Reparent the same navigation node, preserving click handlers, indicator,
   // and refraction host. A header-owned absolute layer stays attached to the fixed header.
   header.append(nav);
  }
 }else if(pinned){marker.after(nav);nav.classList.remove('is-pinned-mobile');marker.style.height='0px';pinned=false}
 syncTone();
}
function scheduleMeasure(){if(!frame)frame=requestAnimationFrame(measure)}
function settled(){nav.classList.remove('is-scrolling');syncTone(true)}
function scroll(){nav.classList.add('is-scrolling');clearTimeout(timer);timer=setTimeout(settled,180);scheduleMeasure()}

measure();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scheduleMeasure,{passive:true});
window.visualViewport?.addEventListener('resize',scheduleMeasure,{passive:true});
if('ResizeObserver' in window){const ro=new ResizeObserver(scheduleMeasure);ro.observe(header);ro.observe(dashboard)}
new MutationObserver(scheduleMeasure).observe(dashboard,{attributes:true,attributeFilter:['hidden']});
if(dock)new MutationObserver(()=>{if(!dock.classList.contains('is-morphing'))syncTone(true)}).observe(dock,{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>syncTone(true)).observe(document.body,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('load',e=>{if(e.target?.tagName==='IMG')syncTone(true)},true);
window.addEventListener('pageshow',()=>{clearTimeout(timer);settled();scheduleMeasure()});
})();
