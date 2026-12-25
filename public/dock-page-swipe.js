/* A capture-phase swipe on the bottom glass pill only. Book and other content remain native. */
(()=>{
'use strict';
const dock=document.getElementById('floating-dock'),pill=document.getElementById('dock-pill'),items=document.getElementById('dock-items');
if(!dock||!pill||!items)return;
const order=['cosplay','concerts','studio'];
const links=order.map(page=>items.querySelector('[data-dock-page="'+page+'"]')).filter(Boolean);
let gesture=null,swipeUntil=0,navigating=false;
const find=(list,id)=>Array.from(list).find(t=>t.identifier===id);
const inside=(x,y,target)=>{if(!target||dock.querySelector('#dock-book')?.contains(target))return false; if(pill.contains(target))return true;return false};
const reset=()=>{gesture=null;};
const suppress=e=>{if(e.cancelable)e.preventDefault();};
function begin(id,x,y,target,kind){if(navigating||!inside(x,y,target))return;gesture={id,x,y,kind,direction:null};}
function move(id,x,y,e,kind){if(!gesture||gesture.kind!==kind||gesture.id!==id)return;
 const dx=x-gesture.x,dy=y-gesture.y;
 if(!gesture.direction&&Math.max(Math.abs(dx),Math.abs(dy))>=8)gesture.direction=Math.abs(dx)>Math.abs(dy)*1.15?'horizontal':'vertical';
 if(gesture.direction==='horizontal')suppress(e);
}
function finish(id,x,y,e,kind){if(!gesture||gesture.kind!==kind||gesture.id!==id)return;const g=gesture;reset();
 const dx=x-g.x,dy=y-g.y;
 if(g.direction==='vertical')return;
 if(Math.abs(dx)<24||Math.abs(dx)<Math.abs(dy)*1.2){if(g.direction==='horizontal'){swipeUntil=performance.now()+500;suppress(e)}return;}
 swipeUntil=performance.now()+650;suppress(e);
 const current=links.findIndex(link=>link.dataset.dockPage===dock.dataset.currentPage);
 if(current<0||links.length<2)return;
 // Keep the three destinations in their displayed order. Stop at either
 // end rather than jumping straight from Cosplay to Studio or vice versa.
 const next=current+(dx<0?1:-1);
 if(next<0||next>=links.length)return;
 const target=links[next];
 navigating=true;
 if(typeof window.yuiNavigatePage==='function')window.yuiNavigatePage(target.href);else location.assign(target.href);
}
document.addEventListener('touchstart',e=>{if(e.touches.length!==1){reset();return}const t=e.touches[0];begin(t.identifier,t.clientX,t.clientY,e.target,'touch')},{capture:true,passive:true});
document.addEventListener('touchmove',e=>{if(!gesture||gesture.kind!=='touch')return;if(e.touches.length!==1){reset();return}const t=find(e.touches,gesture.id);if(t)move(t.identifier,t.clientX,t.clientY,e,'touch')},{capture:true,passive:false});
document.addEventListener('touchend',e=>{if(!gesture||gesture.kind!=='touch')return;const t=find(e.changedTouches,gesture.id);if(t)finish(t.identifier,t.clientX,t.clientY,e,'touch')},{capture:true,passive:false});
document.addEventListener('touchcancel',reset,{capture:true,passive:true});
// Fallback for touch-capable browsers that deliver pointer events without touch events.
if(!('ontouchstart' in window)){
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary)begin(e.pointerId,e.clientX,e.clientY,e.target,'pointer')},true);
 document.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY,e,'pointer'),{capture:true,passive:false});
 document.addEventListener('pointerup',e=>finish(e.pointerId,e.clientX,e.clientY,e,'pointer'),{capture:true,passive:false});
 document.addEventListener('pointercancel',reset,true);
}
document.addEventListener('click',e=>{if(dock.contains(e.target)&&performance.now()<swipeUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
window.addEventListener('pageshow',()=>{navigating=false;swipeUntil=0;reset()});
})();
