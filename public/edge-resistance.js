/* A small, non-blocking desktop overscroll response; touch scrolling remains native. */
(()=>{
  const target=document.querySelector('.studio-main, #page-flow');if(!target)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let stretch=0,timer;
  function reset(){stretch=0;target.classList.remove('edge-pulling');target.style.setProperty('--edge-stretch','0px');}
  window.addEventListener('wheel',e=>{
    if(reduced.matches||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    if(e.target instanceof Element&&e.target.closest('dialog, [role="dialog"], textarea, select, #menu-overlay.is-open'))return;
    const y=window.scrollY,max=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    // Safari/iPadOS can already report native elastic over-scroll; never stack a second effect.
    if(y<-2||y>max+2)return;
    const direction=y<=1&&e.deltaY<0?1:y>=max-1&&e.deltaY>0?-1:0;
    if(!direction){if(stretch)reset();return;}
    stretch=direction*Math.min(18,Math.abs(stretch)*.65+Math.abs(e.deltaY)*.075);
    target.classList.add('edge-pulling');target.style.setProperty('--edge-stretch',stretch.toFixed(2)+'px');
    clearTimeout(timer);timer=setTimeout(reset,100);
  },{passive:true});
  window.addEventListener('scroll',()=>{const y=window.scrollY,max=document.documentElement.scrollHeight-innerHeight;if(stretch&&y>2&&y<max-2)reset();},{passive:true});
  const pressControls='.studio-pill,.studio-quiet,.studio-nav a,.admin-item button,.dock-item,#dock-orb,#dock-book,.client-download-all,.client-download-link,.terminal-actions button';
  document.addEventListener('pointerdown',e=>{const el=e.target instanceof Element?e.target.closest(pressControls):null;if(!el||reduced.matches)return;const r=el.getBoundingClientRect();const pct=(v,origin,size)=>Math.max(12,Math.min(88,(v-origin)/Math.max(1,size)*100));el.style.setProperty('--press-origin',pct(e.clientX,r.left,r.width)+'% '+pct(e.clientY,r.top,r.height)+'%');},{passive:true});
  document.addEventListener('keydown',e=>{if(!['Enter',' '].includes(e.key))return;const el=e.target instanceof Element?e.target.closest(pressControls):null;el?.style.setProperty('--press-origin','50% 50%');});
  reduced.addEventListener?.('change',reset);
})();
