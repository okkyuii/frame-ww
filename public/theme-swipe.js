/* Shared responsive detent gesture. Short swipes advance one stop; long drags track continuously. */
(()=>{
 const track=document.getElementById('theme-detent-track'),thumb=document.getElementById('theme-detent-thumb');
 if(!track||!thumb)return;
 const buttons=[...track.querySelectorAll('[data-mode]')];if(buttons.length!==3)return;
 let drag=null,suppressUntil=0,frame=0;
 const stopFrame=()=>{if(frame){cancelAnimationFrame(frame);frame=0;}};
 const paint=()=>{frame=0;if(!drag||!drag.active)return;thumb.style.transform='translate3d('+drag.position*100+'%,0,0)';};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const selected=()=>buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 const start=(id,x,y,target)=>{
  if(drag)return; suppressUntil=0;
  const rect=track.getBoundingClientRect(),step=Math.max(1,(rect.width-8)/3);
  const at=clamp(Math.floor((x-rect.left-4)/step),0,2),current=selected();
  // Pick up the visible thumb, including during its settling animation.
  const base=current<0?at:current;
  let visual=base;
  if(current>=0){
   const transform=getComputedStyle(thumb).transform;
   const match=transform.match(/^matrix\(([^)]+)\)$/)||transform.match(/^matrix3d\(([^)]+)\)$/);
   if(match){const values=match[1].split(',').map(Number);const px=values.length===16?values[12]:values[4];if(Number.isFinite(px))visual=clamp(px/step,0,2);}
  }
  drag={id,x,y,step,base,visual,active:false,old:thumb.style.transform,lastX:x};
 };
 const restore=()=>{if(!drag)return;stopFrame();thumb.style.transform=drag.old;track.classList.remove('theme-dragging');drag=null;};
 const move=(id,x,y,event)=>{
  if(!drag||drag.id!==id)return;
  const dx=x-drag.x,dy=y-drag.y;
  if(!drag.active){
   if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)*1.15){restore();return;}
   if(Math.abs(dx)<5||Math.abs(dx)<Math.abs(dy))return;
   drag.active=true;track.classList.add('theme-dragging');
  }
  drag.lastX=x;
  if(event.cancelable)event.preventDefault();
  // Keep the thumb bounded at either end of the track.
  const raw=drag.visual+dx/drag.step;
  const pos=clamp(raw,0,2);
  drag.position=pos;
  // Coalesce input events to one compositor transform update per display frame.
  if(!frame)frame=requestAnimationFrame(paint);
 };
 const finish=(id,x,event)=>{
  if(!drag||drag.id!==id)return;
  const d=drag;if(!d.active){drag=null;return;}
  const dx=x-d.x;let offset=Math.round(dx/d.step);
  if(!offset&&Math.abs(dx)>=Math.min(18,d.step*.18))offset=Math.sign(dx);
  const index=clamp(d.base+offset,0,2);
  // Settle from the last displayed transform. Never synchronously force layout.
  stopFrame();
  drag=null;track.classList.remove('theme-dragging');
  if(event.cancelable)event.preventDefault();
  suppressUntil=performance.now()+350;
  buttons[index].click();
 };
 // Native touch events are used for finger swipes (including Safari's adaptive scrolling).
 track.addEventListener('touchstart',e=>{if(e.touches.length!==1){restore();return;}const t=e.changedTouches[0];start(t.identifier,t.clientX,t.clientY,e.target);},{passive:true});
 track.addEventListener('touchmove',e=>{if(e.touches.length!==1){restore();return;}const t=[...e.changedTouches].find(t=>t.identifier===drag?.id);if(t)move(t.identifier,t.clientX,t.clientY,e);},{passive:false});
 track.addEventListener('touchend',e=>{const t=[...e.changedTouches].find(t=>t.identifier===drag?.id);if(t)finish(t.identifier,t.clientX,e);},{passive:false});
 track.addEventListener('touchcancel',restore);
 // Pen retains Pointer Events. Mouse clicks and keyboard navigation stay native.
 track.addEventListener('pointerdown',e=>{if(e.pointerType==='pen')start(e.pointerId,e.clientX,e.clientY,e.target);},{passive:true});
 track.addEventListener('pointermove',e=>{if(e.pointerType==='pen')move(e.pointerId,e.clientX,e.clientY,e);},{passive:false});
 track.addEventListener('pointerup',e=>{if(e.pointerType==='pen')finish(e.pointerId,e.clientX,e);});
 track.addEventListener('pointercancel',e=>{if(e.pointerType==='pen')restore();});
 track.addEventListener('click',e=>{if(e.isTrusted&&e.detail>0&&performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();suppressUntil=0;}},true);
})();
