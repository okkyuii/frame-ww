/* Short, context-aware cursor cues, with a repeatable, cooled-down idle scroll nudge. */
(() => {
  const actions={
    'btn-expand-bc':['GO FULLSCREEN','↗'],
    'bc-exit-fullscreen':['EXIT FULLSCREEN','↙'],
    'bc-prev':['PREVIOUS SHOOT','↑'],'bc-next':['NEXT SHOOT','↓'],
    'bc-active':['VIEW THE FRAMES','↗'],'bc-drag-badge':['NEXT SHOOT','↓'],
    'bc-book-edge':['BOOK HERE','↗'],'footer-book':['BOOK HERE','↗'],
    'dock-book':['BOOK HERE','↗'],'concert-request':['BOOK HERE','↗'],
    'dock-top':['BACK TO TOP','↑'],'btn-wordmark':['BACK TO TOP','↑'],
    'dock-gallery':['EXPLORE THE GALLERY','↗'],'dock-lab':['CLIENT VAULT','↗'],
    'dock-picker':['BROWSE SHOOTS','↗'],'dock-orb':['OPEN THE DOCK','↗'],
    'btn-open-customize':['MAKE IT YOURS','↗'],'btn-close-customize':['CLOSE APPEARANCE','↙'],
    'btn-close-menu':['BACK TO THE GALLERY','↙'],'btn-close-book':['CLOSE BOOKING','↙'],
    'hero-title-language':['SWITCH LANGUAGE','↔'],'flip-like-btn':['SHOW SOME LOVE','↗'],
    'client-code':['ENTER YOUR KEY','→'],'client-submit':['UNLOCK COLLECTION','↗'],'client-reset':['CLEAR THE KEY','↙'],
    'lb-prev':['PREVIOUS FRAME','←'],'lb-next':['NEXT FRAME','→'],'lb-close':['CLOSE FRAME','↙'],
    'concert-viewer-prev':['PREVIOUS FRAME','←'],'concert-viewer-next':['NEXT FRAME','→'],'concert-viewer-close':['CLOSE FRAME','↙'],
    'client-close':['CLOSE FRAME','↙'],'client-lightbox-download':['DOWNLOAD FRAME','↓'],
    'next-shoot-card':['NEXT SHOOT','→'],'faq-toggle-all':['EXPLORE THE FAQ','↗'],
    'ba-handle-knob':['DRAG TO COMPARE','↔'],'btn-download-booking':['DOWNLOAD DETAILS','↓']
  };
  // Keep the decorative label close to the native pointer without losing it off screen.
  const cursorSizes=new WeakMap();
  const sizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
    for(const entry of entries){
      const box=entry.borderBoxSize?.[0];
      cursorSizes.set(entry.target,{w:box?.inlineSize||entry.contentRect.width,h:box?.blockSize||entry.contentRect.height});
    }
  }):null;
  window.yuiCursorPosition=(x,y,el)=>{
    let size=cursorSizes.get(el);
    if(!size||!size.w||!size.h){size={w:el.offsetWidth||160,h:el.offsetHeight||28};cursorSizes.set(el,size);sizeObserver?.observe(el)}
    const gap=10,w=size.w,h=size.h,vw=window.innerWidth,vh=window.innerHeight;
    const left=x+gap+w<=vw-4?x+gap:Math.max(4,x-gap-w);
    const top=y+gap+h<=vh-4?y+gap:Math.max(4,y-gap-h);
    return 'translate3d('+left.toFixed(1)+'px,'+top.toFixed(1)+'px,0)';
  };
  // Safari can move the OS pointer out to the browser chrome without a
  // document-level mouseleave. Hide stale labels at all viewport exits.
  const hideBadge=()=>document.getElementById('custom-cursor')?.classList.remove('is-visible');
  document.documentElement.addEventListener('pointerleave',hideBadge,{passive:true});
  document.addEventListener('pointerout',event=>{if(event.relatedTarget==null)hideBadge()},{passive:true});
  document.addEventListener('mouseleave',hideBadge,{passive:true});
  window.addEventListener('blur',hideBadge);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hideBadge()});
  const nudgeLabel="EXPLORE ANOTHER PAGE?";
  let nudgeActive=false;
  window.yuiCursorCue = (origin) => {
    const el=origin?.closest?.('[data-cursor-label], button, a[href], summary, input:not([type=hidden]), select, textarea, label, [role=button]');
    const idle={label:nudgeActive?nudgeLabel:'SCROLL, SCROLL',icon:nudgeActive?'↗':'↓',target:null};
    if(!el||el.disabled||el.getAttribute('aria-disabled')==='true'||el.closest('[inert]'))return idle;
    let pair=actions[el.id];
    if(el.id==='btn-expand-bc'&&el.getAttribute('aria-expanded')==='true')pair=['EXIT FULLSCREEN','↙'];
    if(el.id==='dock-picker'&&el.closest('.concert-page'))pair=['BACK TO COSPLAY','↗'];
    if(!pair&&el.dataset.cursorLabel)pair=[el.dataset.cursorLabel,el.dataset.cursorIcon||'↗'];
    if(!pair&&el.matches('.concert-credits-list a'))pair=['VISIT THEIR PAGE','↗'];
    if(!pair&&el.matches('.client-download-all'))pair=['DOWNLOAD ALL','↓'];
    if(!pair&&el.matches('.client-download-link,[download]'))pair=['DOWNLOAD FRAME','↓'];
    if(!pair&&el.matches('summary'))pair=[el.parentElement?.open?'CLOSE THE ANSWER':'READ MORE','↗'];
    if(!pair&&(el.matches('input[type=file]')||(el.matches('label')&&el.querySelector?.('input[type=file]'))))pair=['CHOOSE A FILE','↗'];
    if(!pair&&el.matches('input[type=date]'))pair=['CHOOSE A DATE','↗'];
    if(!pair&&el.matches('input[type=color]'))pair=['CHOOSE A COLOR','↗'];
    if(!pair&&el.matches('input[type=range]'))pair=['DRAG TO ADJUST','↔'];
    if(!pair&&el.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])'))pair=['TYPE HERE','→'];
    if(!pair&&el.matches('select'))pair=['CHOOSE AN OPTION','↓'];
    if(!pair&&el.matches('input[type=checkbox],input[type=radio]'))pair=['TOGGLE OPTION','↗'];
    if(!pair){const label=(el.getAttribute('aria-label')||el.textContent||'').replace(/[↗↙→←↓↑↕↔×]/g,'').replace(/\s+/g,' ').trim();
      pair=[label&&label.length<=24?label.toUpperCase():(el.matches('a')?'OPEN LINK':'PRESS HERE'),'↗'];}
    return {label:pair[0],icon:pair[1],target:el};
  };

  // Desktop only: reuse the idle cursor pill, never cover an interactive control.
  const fine=matchMedia('(min-width:851px) and (hover:hover) and (pointer:fine)');
  let nextAllowed=0,point=null,lastY=window.scrollY,lastTime=0,travel=0,hideTimer=0;
  const cursor=()=>document.getElementById('custom-cursor');
  const blocked=()=>document.hidden||document.documentElement.matches('.stage-expanded,.lightbox-open,.customize-open')||document.body.matches('.concert-viewer-open')||!!document.querySelector('dialog[open]');
  const eligible=()=>fine.matches&&cursor()?.classList.contains('enabled')&&cursor()?.classList.contains('is-visible')&&point&&!blocked();
  function refresh(){
    if(!eligible())return;
    const origin=document.elementFromPoint(point.x,point.y),cue=window.yuiCursorCue(origin);
    if(cue.target)return;
    const pill=document.getElementById('cursor-pill'),circle=document.getElementById('cursor-circle');
    if(pill)pill.textContent=cue.label;if(circle)circle.textContent=cue.icon;
    const badge=cursor();if(badge)badge.style.transform=window.yuiCursorPosition(point.x,point.y,badge);
  }
  function hide(){
    if(!nudgeActive)return;nudgeActive=false;clearTimeout(hideTimer);hideTimer=0;refresh();
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    point={x:e.clientX,y:e.clientY};
    if(nudgeActive&&window.yuiCursorCue(e.target).target)hide();
  },{capture:true,passive:true});
  document.addEventListener('pointerdown',hide,{capture:true,passive:true});
  document.addEventListener('mouseleave',()=>{point=null;hide()});
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('scroll',()=>{
    const y=window.scrollY,now=performance.now(),delta=Math.abs(y-lastY);lastY=y;
    if(nudgeActive||now<nextAllowed||!fine.matches||!eligible()){travel=0;lastTime=now;return}
    if(now-lastTime>1400)travel=0;
    lastTime=now;travel+=delta;
    const height=window.innerHeight,max=Math.max(0,document.documentElement.scrollHeight-height);
    const boundary=y<100||max-y<100;
    if(max<height||travel<(boundary?height:height*2.5)||delta===0)return;
    const origin=document.elementFromPoint(point.x,point.y);
    if(window.yuiCursorCue(origin).target)return;
    travel=0;nextAllowed=now+12000;
    nudgeActive=true;refresh();hideTimer=setTimeout(hide,4000);
  },{passive:true});
})();

