/* V61: gentle, frame-rate-independent springs; no independent transform tween.
   Pointer movement is passive. Touch preserves vertical scrolling and pinch zoom. */
(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const calm=()=>reduce.matches||document.body.classList.contains('calm-motion')||document.documentElement.classList.contains('calm-motion');
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const make=(x)=>({x,v:0,t:x});
 function step(s,dt,k=235,c=29){const a=k*(s.t-s.x)-c*s.v;s.v+=a*dt;s.x+=s.v*dt;}
 const atRest=s=>Math.abs(s.x-s.t)<.025&&Math.abs(s.v)<.06;
 document.querySelectorAll('[data-opening-frame]').forEach(stage=>{
  const btn=stage.querySelector('.frame-trigger'),object=stage.querySelector('.frame-object');if(!btn||!object)return;
  const rx=make(7),ry=make(-16),spread=make(0),press=make(0),springs=[rx,ry,spread,press];
  let frame=0,last=0,timer=0,down=null;
  function paint(){object.style.setProperty('--frame-rx',rx.x.toFixed(2)+'deg');object.style.setProperty('--frame-ry',ry.x.toFixed(2)+'deg');object.style.setProperty('--frame-glint',(ry.x*.65).toFixed(2)+'px');object.style.setProperty('--frame-spread',clamp(spread.x,0,1.02).toFixed(4));object.style.setProperty('--frame-press',clamp(press.x,0,1).toFixed(4));}
  function settle(){for(const s of springs){s.x=s.t;s.v=0;}paint();delete stage.dataset.moving;}
  function update(t){
   frame=0;let dt=clamp((t-last)/1000,.001,.05);last=t;
   if(calm()){rx.t=7;ry.t=-16;press.t=0;settle();return;}
   while(dt>0){const d=Math.min(dt,1/120);for(const s of springs)step(s,d);dt-=d;}
   paint();
   if(springs.every(atRest)){settle();return;}
   frame=requestAnimationFrame(update);
  }
  const queue=()=>{if(calm()){settle();return;}if(!frame){stage.dataset.moving='true';last=performance.now();frame=requestAnimationFrame(update)}};
  const reset=()=>{rx.t=7;ry.t=-16;press.t=0;queue()};
  stage.addEventListener('pointermove',e=>{
   if(calm()||e.pointerType==='touch')return;
   const r=stage.getBoundingClientRect();
   rx.t=clamp(7-(e.clientY-r.top-r.height/2)/r.height*14,-1,15);
   ry.t=clamp(-16+(e.clientX-r.left-r.width/2)/r.width*22,-27,-5);
   queue();
  },{passive:true});
  stage.addEventListener('pointerleave',reset,{passive:true});
  stage.addEventListener('pointercancel',()=>{down=null;reset()},{passive:true});
  btn.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};if(!calm()){press.t=1;queue()}},{passive:true});
  window.addEventListener('pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y)>12;down=null;press.t=0;if(moved)spread.t=0;queue()},{passive:true});
  btn.addEventListener('click',()=>{
   clearTimeout(timer);press.t=0;spread.t=1;queue();
   timer=setTimeout(()=>{spread.t=0;queue()},calm()?400:360);
  });
  reduce.addEventListener?.('change',reset);
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;clearTimeout(timer);rx.t=7;ry.t=-16;press.t=spread.t=0;settle()});
 });
})();

// A brief, layout-independent gesture hint, once per page visit.
(() => {
 const badge=document.getElementById('bc-drag-badge'),card=document.getElementById('bc-card'),stage=document.getElementById('bc-drag-zone');
 if(!badge||!stage||!card)return;
 let shown=false,timer=0;
 function hide(){clearTimeout(timer);timer=0;delete badge.dataset.hintVisible;badge.tabIndex=-1;badge.setAttribute('aria-hidden','true');}
 function teach(){if(matchMedia('(hover:hover) and (pointer:fine)').matches||shown||document.hidden||card.classList.contains('is-expanded'))return;shown=true;badge.dataset.hintVisible='true';badge.tabIndex=0;badge.removeAttribute('aria-hidden');timer=setTimeout(()=>{if(document.activeElement!==badge)hide();else badge.addEventListener('blur',hide,{once:true})},6000);}
 hide();
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting)teach();else hide()},{threshold:.26});observer.observe(card);}
 else teach();
 const stop=()=>{shown=true;hide()};
 badge.addEventListener('click',stop,{passive:true});stage.addEventListener('pointerdown',stop,{passive:true});
 stage.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))stop()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
})();

