(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
 const THEME='frameww_theme_mode_v1',MOTION='yuihhh_calm_motion_v1',ACCENT='yuihhh_accent_v1',HAPTIC='yuihhh_haptics_v1';
 const state={calmMotion:reduce.matches||read(MOTION)===true,accentOverride:read(ACCENT)||'AUTO'};
 const hasFinePointer=matchMedia('(hover:hover) and (pointer:fine)').matches;
 const swapTextLabel=(el,text)=>{if(el)el.textContent=text};
 const modeMap={light:'paper',auto:'sage',dark:'dark',cream:'cream',sage:'sage'};
 const colors={sage:'#d8dbd4',paper:'#f4f2ee',dark:'#0d0f0c',cream:'#ece7da'};
 const modes=['light','auto','dark'];
 function applyTheme(mode){
  if(!Object.prototype.hasOwnProperty.call(modeMap,mode))mode='auto';
  const theme=mode==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':modeMap[mode],detent=mode;document.body.dataset.themeChoice=mode;
  document.body.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=colors[theme];
  document.getElementById('theme-detent-thumb').style.transform='translate3d('+Math.max(0,modes.indexOf(detent))*100+'%,0,0)';
  document.querySelectorAll('#theme-detent-track [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===detent)));
  document.querySelectorAll('#theme-swatches [data-theme-pick]').forEach(b=>{const active=b.dataset.themePick===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  write(THEME,mode);
 }
const normalizeCuratedAccent=value=>({"#ff5a2d": "#d94832", "#b39bd5": "#a89bd3", "#d6b66a": "#d4b56a", "#c4b77c": "#d4b56a"})[String(value).toLowerCase()]||value;
 function applyAccent(value){
 value=normalizeCuratedAccent(value);
  if(value!=='AUTO'&&!/^#[0-9a-f]{6}$/i.test(value))value='AUTO';
  state.accentOverride=value;write(ACCENT,value);
  const automatic=read('yuihhh_auto_accent_v1');const hex=value==='AUTO'?(/^#[0-9a-f]{6}$/i.test(automatic||'')?automatic:'#d94832'):value;const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  document.documentElement.style.setProperty('--accent',hex);document.documentElement.style.setProperty('--accent-rgb',rgb.join(', '));
  const lum=rgb.map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;});const contrast=lum[0]*.2126+lum[1]*.7152+lum[2]*.0722>.179?'#111310':'#f4f6f2';
  document.documentElement.style.setProperty('--accent-ink',contrast);
  document.querySelectorAll('#accent-swatches [data-accent]').forEach(b=>{const selected=b.dataset.accent===value;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('active',selected&&b.classList.contains('choice-btn'));});
 }
 const motionBtn=document.getElementById('opt-motion-toggle');
 function syncMotion(){document.body.classList.toggle('calm-motion',state.calmMotion);motionBtn.textContent=state.calmMotion?'Calm Reduced':'Full Flowing';motionBtn.classList.toggle('active',!state.calmMotion);}
 applyTheme(read(THEME)||'auto');applyAccent(state.accentOverride);syncMotion();
 document.querySelectorAll('#theme-detent-track [data-mode]').forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.mode)));
 matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if((read(THEME)||'auto')==='auto')applyTheme('auto');});
 document.querySelectorAll('#theme-swatches [data-theme-pick]').forEach(b=>b.addEventListener('click',()=>applyTheme({sage:'sage',cream:'cream'}[b.dataset.themePick])));
 document.querySelectorAll('#accent-swatches [data-accent]').forEach(b=>b.addEventListener('click',()=>applyAccent(b.dataset.accent)));
 motionBtn.addEventListener('click',()=>{state.calmMotion=!state.calmMotion;write(MOTION,state.calmMotion);syncMotion();refreshConcertText();});
 reduce.addEventListener?.('change',()=>{state.calmMotion=reduce.matches||read(MOTION)===true;syncMotion();});
 const haptic=document.getElementById('opt-haptic-toggle');haptic.checked=read(HAPTIC)!==false;
 haptic.addEventListener('change',()=>write(HAPTIC,haptic.checked));
 document.getElementById('haptic-support').textContent=typeof navigator.vibrate==='function'?'A light pulse on supported touch controls.':'Your browser may only support native switch feedback.';
 document.addEventListener('click',e=>{if(!haptic.checked||typeof navigator.vibrate!=='function'||!e.isTrusted||e.detail===0)return;if(e.pointerType&&!['touch','pen'].includes(e.pointerType))return;if(!e.pointerType&&!matchMedia('(pointer:coarse)').matches)return;const control=e.target.closest?.('#floating-dock button,#floating-dock a,#btn-open-customize,#btn-close-customize,[data-concert-photo],#concert-viewer-close,#concert-viewer-prev,#concert-viewer-next,#concert-request');if(!control||control.disabled||control.getAttribute('aria-hidden')==='true')return;try{navigator.vibrate(12)}catch{}},{capture:true,passive:true});
 const opener=document.getElementById('btn-open-customize'),drawer=document.getElementById('customize-drawer'),backdrop=document.getElementById('customize-backdrop'),close=document.getElementById('btn-close-customize');
 function openDrawer(){
  document.documentElement.classList.add('customize-open');opener.setAttribute('aria-expanded','true');
  drawer.inert=false;drawer.classList.remove('translate-x-full');backdrop.classList.remove('opacity-0','invisible');close.focus({preventScroll:true});
 }
 function closeDrawer(){
  document.documentElement.classList.remove('customize-open');opener.setAttribute('aria-expanded','false');
  drawer.inert=true;drawer.classList.add('translate-x-full');backdrop.classList.add('opacity-0','invisible');opener.focus({preventScroll:true});
 }
 opener.addEventListener('click',openDrawer);close.addEventListener('click',closeDrawer);backdrop.addEventListener('click',closeDrawer);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.inert)closeDrawer()});
 drawer.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const controls=[...drawer.querySelectorAll('button,input')].filter(el=>!el.disabled&&el.getClientRects().length);const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
    const dockEl = document.getElementById('floating-dock');
    const dockPill = document.getElementById('dock-pill');
    const dockItemsWrap = document.getElementById('dock-items');
    const dockMark = document.getElementById('dock-indicator');
    const dockShimmer = document.getElementById('dock-shimmer');
    const dockProgressRing = document.getElementById('dock-progress-ring');
    const dockOrb = document.getElementById('dock-orb');
    const dockOrbIcon = document.getElementById('dock-orb-icon');
    const dockTooltipLabel = document.getElementById('dock-tooltip-label');
    const dockLinks = dockEl ? [...dockEl.querySelectorAll('[data-dock-page]')] : [];

    const DOCK_SOLID_ICONS = {
      home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.4a1 1 0 0 1 .64.23l8.6 7.1a1 1 0 0 1 .36.77V20a1.6 1.6 0 0 1-1.6 1.6h-5.1a.6.6 0 0 1-.6-.6v-5.6a2.3 2.3 0 0 0-4.6 0V21a.6.6 0 0 1-.6.6H4A1.6 1.6 0 0 1 2.4 20v-9.5a1 1 0 0 1 .36-.77l8.6-7.1A1 1 0 0 1 12 2.4z"/></svg>',
      gallery: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h10a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm2 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10.8 8.3l-3.4-3.4a1.4 1.4 0 0 0-2 0l-2.3 2.3-2-2a1.4 1.4 0 0 0-2 0L4.2 17a3.2 3.2 0 0 0 2.8 2h10a3.2 3.2 0 0 0 2.8-2.7z"/></svg>',
      lab: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M7.5 10V7a4.5 4.5 0 1 1 9 0v3h.5a3.5 3.5 0 0 1 3.5 3.5v5A3.5 3.5 0 0 1 17 22H7a3.5 3.5 0 0 1-3.5-3.5v-5A3.5 3.5 0 0 1 7 10h.5ZM9.5 10h5V7a2.5 2.5 0 0 0-5 0v3Zm3.5 5a1 1 0 1 0-2 0v2a1 1 0 1 0 2 0v-2Z"/></svg>'
    };

    const RING_CIRCUMFERENCE = 163.36;
    // A deliberate scroll, not a small adjustment, should collapse the dock.
    const DOCK_COLLAPSE_TRAVEL=140, DOCK_COLLAPSE_MIN_Y=200, DOCK_EXPAND_TRAVEL=48;
    let dockCollapsed = false;
    let dockManualOpen = false;
    let dockActiveKey = '';
    let dockScrollAnchor = window.scrollY || 0;
    let dockMorphTimer = null;
    let dockShimmerAnimation = null;
    let dockNavigationUntil=0;
    const desktopDockMorph=matchMedia('(min-width: 851px) and (hover:hover) and (pointer:fine)');

    function triggerDockShimmer() {
      if (!dockShimmer || state.calmMotion || matchMedia('(max-width:600px)').matches || (desktopDockMorph.matches&&dockEl.classList.contains('is-morphing'))) return;
      dockShimmerAnimation?.cancel();
      dockShimmerAnimation = dockShimmer.animate([
        {transform:'translate3d(-135%,0,0)',opacity:0},
        {transform:'translate3d(-70%,0,0)',opacity:1,offset:.22},
        {transform:'translate3d(135%,0,0)',opacity:0}
      ],{duration:680,easing:'cubic-bezier(.22,.72,.25,1)'});

    }

    function syncDockIndicator() {
      if(window.yuiDockSwitching||(desktopDockMorph.matches&&dockEl.classList.contains('is-morphing')))return;
      if (!dockMark || !dockLinks.length || dockCollapsed) return;
      const active = dockLinks.find(b => b.getAttribute('aria-current') === 'true') || dockLinks[0];
      if (!active || active.offsetWidth <= 0) return;
      dockMark.style.width = `${active.offsetWidth}px`;
      dockMark.style.transform = `translate3d(${active.offsetLeft}px, 0, 0)`;
      dockMark.style.opacity = '1';
    }

    function setDockTabIndex(collapsed) {
      if (!dockEl) return;
      dockEl.querySelectorAll('.dock-item, #dock-book').forEach(btn => {
        btn.setAttribute('tabindex', collapsed ? '-1' : '0');
        btn.setAttribute('aria-hidden', collapsed ? 'true' : 'false');
      });
      if (dockOrb) {
        dockOrb.setAttribute('tabindex', collapsed ? '0' : '-1');
        dockOrb.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      }
    }

    // Keep glyphs readable against clear glass. Sample the document surface
    // below the lens, not its own translucent pixels. Throttle to avoid
    // re-running hit testing on every scroll animation frame.
    let dockToneAt=0,dockToneTimer=0;
    function syncDockTone(force=false){
      if(!dockEl||!dockPill||typeof document.elementsFromPoint!=='function'||(desktopDockMorph.matches&&dockEl.classList.contains('is-morphing')))return;
      const now=performance.now();if(!force&&now-dockToneAt<95){clearTimeout(dockToneTimer);dockToneTimer=setTimeout(()=>syncDockTone(true),100);return;}clearTimeout(dockToneTimer);dockToneTimer=0;dockToneAt=now;
      const target=dockCollapsed?dockOrb:dockPill,r=target.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const x=Math.max(1,Math.min(innerWidth-1,r.left+r.width/2)),y=Math.max(1,Math.min(innerHeight-1,r.top+r.height/2));
      // Concert photographs use concert-photo/cover, not Cosplay's photo-slot classes.
      // Sample both the middle and top of the glass to retain legibility at a photo edge.
      const photoSurface='.concert-photo,.concert-cover,.stage-placeholder,.photo-slot';
      const overPhoto=(px,py)=>document.elementsFromPoint(px,py).some(el=>!dockEl.contains(el)&&!el.closest('#custom-cursor,#toast,#preloader')&&el.closest(photoSurface));
      const upperY=Math.max(1,Math.min(innerHeight-1,r.top+r.height*.22));
      const onDarkSurface=overPhoto(x,y)||overPhoto(x,upperY);
      const tone=document.body.dataset.theme==='dark'||onDarkSurface?'dark':'light';
      if(dockEl.dataset.dockTone!==tone)dockEl.dataset.dockTone=tone;
    }

    function setDockCollapsed(collapsed) {
      if (!dockEl || dockCollapsed === collapsed) return;
      dockCollapsed = collapsed;
      if(collapsed&&dockProgressRing){const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);dockProgressRing.style.strokeDashoffset=(RING_CIRCUMFERENCE*(1-Math.max(0,Math.min(max,window.scrollY))/max)).toFixed(2);}
      if (dockPill) dockPill.style.transform = '';
      dockEl.classList.toggle('is-collapsed', collapsed);
      dockEl.classList.add('is-morphing');
      clearTimeout(dockMorphTimer);
      dockMorphTimer = setTimeout(() => {dockEl.classList.remove('is-morphing');syncDockTone(true);if(desktopDockMorph.matches&&!collapsed){syncDockIndicator();triggerDockShimmer()}},desktopDockMorph.matches?(collapsed?580:505):(collapsed?790:500));

      const focused=document.activeElement;
      setDockTabIndex(collapsed);
      if(collapsed && focused && dockEl.contains(focused) && focused!==dockOrb) dockOrb?.focus({preventScroll:true});
      triggerDockShimmer();

      if (!collapsed) {
        requestAnimationFrame(syncDockIndicator);
        setTimeout(syncDockIndicator, 260);
        setTimeout(syncDockIndicator, 540);
      }
    }

    function updateDock(rawY, forceIndicator) {
      if (!dockEl || !dockLinks.length) return;
      if(window.yuiDockSwitching){dockScrollAnchor=rawY||0;return;}
      if(performance.now()<(window.yuiDockArrivalUntil||0))dockNavigationUntil=Math.max(dockNavigationUntil,window.yuiDockArrivalUntil);

      // Update live scroll-progress rim ring around collapsed orb
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      rawY = Math.max(0, Math.min(maxScroll, rawY));
      dockScrollAnchor = Math.max(0, Math.min(maxScroll, dockScrollAnchor));
      const progress = rawY / maxScroll;
      if (dockProgressRing && dockCollapsed) {
        const offset=(RING_CIRCUMFERENCE*(1-progress)).toFixed(2);
        if(dockProgressRing.style.strokeDashoffset!==offset)dockProgressRing.style.strokeDashoffset=offset;
      }

      // Keep the dock steady during a deliberate section jump.
      if(performance.now()<dockNavigationUntil){dockScrollAnchor=rawY;}
      // Scroll-direction hysteresis so the dock never chatters
      else if (rawY < 72) {
        dockManualOpen = false;
        dockScrollAnchor = rawY;
        setDockCollapsed(false);
      } else {
        const delta = rawY - dockScrollAnchor;
        if (!dockCollapsed && !dockManualOpen && rawY >= DOCK_COLLAPSE_MIN_Y && delta >= DOCK_COLLAPSE_TRAVEL) {
          dockManualOpen = false;
          dockScrollAnchor = rawY;
          setDockCollapsed(true);
        } else if (delta <= -DOCK_EXPAND_TRAVEL) {
          dockScrollAnchor = rawY;
          setDockCollapsed(false);
        } else if (!dockManualOpen && Math.abs(delta) > 4) {
          // Keep anchor drifting smoothly when already moving in current direction
          if ((dockCollapsed && delta > 0) || (!dockCollapsed && delta < 0)) {
            dockScrollAnchor = rawY;
          }
        }
      }

      // Page selection is stable while browsing; Vault is a separate explicit destination.
      const selectedKey = 'concerts';
      const active = dockLinks.find(b=>b.dataset.dockPage===selectedKey)||dockLinks[0];
      const nextKey = active.dataset.tabKey || 'home';
      const tabChanged = nextKey !== dockActiveKey;

      if(tabChanged || forceIndicator)dockLinks.forEach(btn => btn.setAttribute('aria-current', btn === active ? 'true' : 'false'));

      if (tabChanged) {
        dockActiveKey = nextKey;
        if (dockTooltipLabel) swapTextLabel(dockTooltipLabel, active.dataset.tabName || 'Home');
        if (dockOrbIcon && active.querySelector(".icon-solid")) {
          if (state.calmMotion || !dockOrbIcon.innerHTML) {
            dockOrbIcon.innerHTML = active.querySelector(".icon-solid").outerHTML.replace('class="icon-solid"','');
          } else {
            dockOrbIcon.classList.add('is-swapping');
            setTimeout(() => {
              dockOrbIcon.innerHTML = active.querySelector(".icon-solid").outerHTML.replace('class="icon-solid"','');
              dockOrbIcon.classList.remove('is-swapping');
            }, 140);
          }
        }
        triggerDockShimmer();
      }

      if (tabChanged || forceIndicator) syncDockIndicator();
      syncDockTone(forceIndicator);
    }

    if (dockOrb) {
      dockOrb.addEventListener('click', (event) => {
        dockManualOpen = true;
        dockScrollAnchor = window.scrollY || 0;
        setDockCollapsed(false);
        if(event.detail===0) (dockLinks.find(b=>b.getAttribute('aria-current')==='true')||dockLinks[0])?.focus({preventScroll:true});

      });
    }

    // Subtle 3D magnetic pointer tilt on the smoked glass dock pill
    if (dockPill && hasFinePointer) {
      dockPill.addEventListener('pointermove', (e) => {
        if (state.calmMotion || matchMedia('(max-width:600px)').matches || dockCollapsed || dockEl.classList.contains('is-morphing')) return;
        const r = dockPill.getBoundingClientRect();
        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        dockPill.style.transform = `perspective(520px) rotateX(${(-ny * 10).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg)`;
      });
      dockPill.addEventListener('pointerleave', () => {
        dockPill.style.transform = '';
      });
    }

    if (dockItemsWrap) {
      dockItemsWrap.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'transform' && !dockCollapsed) syncDockIndicator();
      });
    }

    // Tap outside collapses a manually expanded dock while scrolled down
    document.addEventListener('click', (e) => {
      // Dismissing a dock-opened dialog should not immediately hide its navigation.
      if(e.target.closest?.('#menu-overlay,#book-drawer,#book-backdrop,#customize-drawer,#lightbox-modal'))return;
      if (dockManualOpen && !dockCollapsed && (window.scrollY || 0) >= 96) {
        if (dockEl && !dockEl.contains(e.target)) {
          dockManualOpen = false;
          setDockCollapsed(true);
        }
      }
    });



 const focusBlocks=[...document.querySelectorAll('#concert-main h1,#concert-main h2,#concert-main .support')];
 const desktopMotion=matchMedia('(min-width:851px) and (hover:hover) and (pointer:fine)');
 const focusObserver='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting){target.classList.add('focus-active');focusObserver.unobserve(target);}
 },{threshold:.12}):null;
 for(const el of focusBlocks){
   const raw=el.textContent.trim(),characterReveal=el.matches('h1,h2');
   el.classList.add('lens-text');el.classList.toggle('char-reveal',characterReveal);
   if(characterReveal)el.setAttribute('aria-label',raw);
   const frag=document.createDocumentFragment();let index=0,charIndex=0;
   const graphemes=part=>typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(part)].map(x=>x.segment):Array.from(part);
   const characterDelay=Math.min(36,530/Math.max(1,graphemes(raw.replace(/\s+/g,'')).length-1));
   const totalWords=raw.split(/\s+/).length;
   for(const part of raw.split(/(\s+)/)){
     if(!part)continue;
     if(/^\s+$/.test(part)){frag.append(document.createTextNode(part));continue;}
     const word=document.createElement('span'),ink=document.createElement('span');
     word.className='focus-word';ink.className='focus-ink';
     if(characterReveal){for(const letter of graphemes(part)){const ch=document.createElement('span');ch.className='focus-char';ch.textContent=letter;ch.style.setProperty('--char-delay',Math.round(charIndex++*characterDelay)+'ms');ink.append(ch);}word.setAttribute('aria-hidden','true');}
     else ink.textContent=part;
     word.style.setProperty('--word-strength',(2.5+6.5*(totalWords===1?1:index/(totalWords-1))).toFixed(2)+'px');
     word.style.setProperty('--focus-delay',Math.min(index++*74,580)+'ms');
     word.append(ink);frag.append(word);
   }
   el.replaceChildren(frag);if(focusObserver)focusObserver.observe(el);else el.classList.add('focus-active');
 }
 function refreshConcertText(){
   const h=innerHeight||800,top=document.getElementById('site-header').getBoundingClientRect().bottom,edge=Math.min(120,h*.17);
   for(const el of focusBlocks){
     if(el.classList.contains('char-reveal'))continue;
     const r=el.getBoundingClientRect();if(r.bottom<top-50||r.top>h+50)continue;
     const t=Math.max(0,Math.min(1,Math.min(r.bottom-top,h-r.top)/edge));
     const value=(state.calmMotion||el.matches(':focus-within')?0:(1-t)**2).toFixed(2);
     if(el.dataset.edgeLevel!==value){el.dataset.edgeLevel=value;el.style.setProperty('--edge-level',value);el.classList.toggle('edge-defocusing',Number(value)>0);}
   }
 }
 refreshConcertText();
 // Same cursor tracking and labels as the cosplay portfolio; no idle animation loop.
 const customCursor=document.getElementById('custom-cursor'),cursorOption=document.getElementById('opt-cursor-toggle');
 const cursorCircle=document.getElementById('cursor-circle'),cursorPill=document.getElementById('cursor-pill');
 const cursorMedia=matchMedia('(min-width:851px) and (hover:hover) and (pointer:fine)');
 let cursorOn=read('yuihhh_custom_cursor_v1')!==false,cursorFrame=0,cx=0,cy=0,tx=0,ty=0;
 function syncCursor(){cursorOn=read('yuihhh_custom_cursor_v1')!==false;cursorOption.disabled=!cursorMedia.matches;cursorOption.textContent=cursorMedia.matches?'Custom Cursor: '+(cursorOn?'ON':'OFF'):'Custom Cursor · desktop only';cursorOption.classList.toggle('active',cursorMedia.matches&&cursorOn);customCursor.classList.toggle('enabled',cursorOn&&cursorMedia.matches);if(!cursorOn||!cursorMedia.matches)customCursor.classList.remove('is-visible');}
 function tickCursor(){cursorFrame=0;if(!cursorOn||!customCursor.classList.contains('is-visible')||document.hidden)return;cx=tx;cy=ty;customCursor.style.transform=window.yuiCursorPosition(cx,cy,customCursor);}
 document.addEventListener('pointermove',event=>{if(event.pointerType==='touch'||!cursorOn||!cursorMedia.matches)return;if(!customCursor.classList.contains('is-visible')){cx=event.clientX;cy=event.clientY;customCursor.classList.add('is-visible');}tx=event.clientX;ty=event.clientY;cx=tx;cy=ty;customCursor.style.transform=window.yuiCursorPosition(cx,cy,customCursor);const {target,label,icon}=window.yuiCursorCue(event.target);if(cursorPill.textContent!==label)cursorPill.textContent=label;if(cursorCircle.textContent!==icon)cursorCircle.textContent=icon;customCursor.classList.toggle('is-active-target',!!target);},{passive:true});
 document.addEventListener('mouseleave',()=>customCursor.classList.remove('is-visible'));
 cursorOption.addEventListener('click',()=>{write('yuihhh_custom_cursor_v1',!cursorOn);syncCursor();});
 cursorMedia.addEventListener?.('change',syncCursor);syncCursor();
 const photos=[...document.querySelectorAll('[data-concert-photo]')];
 // A lazy image may finish after its scroll entrance. Reveal the pixels only
 // when the browser has loaded and decoded them, without changing layout.
 function waitForConcertImage(img,onReady,onError,strictDecode=false){
   let settled=false;
   const cleanup=()=>{img.removeEventListener('load',loaded);img.removeEventListener('error',failed);};
   const finish=()=>{if(settled)return;settled=true;cleanup();onReady();};
   const failed=()=>{if(settled)return;settled=true;cleanup();onError();};
   function loaded(){
     if(!img.naturalWidth){failed();return;}
     if(typeof img.decode==='function'){const decoded=img.decode().catch(()=>{});(strictDecode?decoded:Promise.race([decoded,new Promise(resolve=>setTimeout(resolve,450))])).then(finish);}
     else finish();
   }
   img.addEventListener('load',loaded,{once:true});img.addEventListener('error',failed,{once:true});
   if(img.complete){if(img.naturalWidth)loaded();else failed();}
   return ()=>{settled=true;cleanup();};
 }
 // Phone: cached and lazy images use the same once-per-frame reveal.
 // A slow image must never hold up another photograph.
 const phonePhotoMotion=matchMedia('(max-width: 740px)');
 const mobileRecords=new Map(),mobileQueue=new Set();
 let mobileFrame=0;
 function flushMobilePhotos(){
   mobileFrame=0;
   const batch=[...mobileQueue].sort((a,b)=>a.index-b.index);mobileQueue.clear();
   batch.forEach((record,index)=>{
     if(record.revealed)return;
     record.revealed=true;
     record.img.style.setProperty('--concert-load-delay',state.calmMotion||reduce.matches?'0ms':Math.min(index*80,240)+'ms');
     record.img.dataset.concertImage='ready';
   });
 }
 function maybeRevealMobile(record){
   if(record.revealed||!record.decoded||(!record.seen&&!state.calmMotion&&!reduce.matches))return;
   mobileQueue.add(record);if(!mobileFrame)mobileFrame=requestAnimationFrame(flushMobilePhotos);
 }
 const mobilePhotoObserver=phonePhotoMotion.matches&&'IntersectionObserver' in window?new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     const record=mobileRecords.get(entry.target);if(!record)continue;
     record.seen=true;mobilePhotoObserver.unobserve(entry.target);maybeRevealMobile(record);
   }
 },{threshold:.02}):null;
 for(const [index,button] of photos.entries()){
   const img=button.querySelector('img');if(!img)continue;
   if(!phonePhotoMotion.matches){
     if(img.complete&&img.naturalWidth)continue;
     img.dataset.concertImage='pending';
     waitForConcertImage(img,()=>{img.dataset.concertImage='ready';},()=>{img.dataset.concertImage='error';});
     continue;
   }
   const record={img,index,seen:!mobilePhotoObserver,decoded:false,revealed:false};
   mobileRecords.set(button,record);img.dataset.concertImage='pending';mobilePhotoObserver?.observe(button);
   waitForConcertImage(img,()=>{record.decoded=true;maybeRevealMobile(record)},()=>{record.revealed=true;img.dataset.concertImage='error';mobilePhotoObserver?.unobserve(button)},true);
 }
 reduce.addEventListener?.('change',()=>{if(reduce.matches)for(const record of mobileRecords.values())maybeRevealMobile(record)});


 const viewer=document.getElementById('concert-viewer'),viewerMedia=document.getElementById('concert-viewer-media'),viewerCount=document.getElementById('concert-viewer-count'),viewerTitle=document.getElementById('concert-viewer-title'),viewerDescription=document.getElementById('concert-viewer-description');
 let currentPhoto=0,viewerReturn=null,cancelViewerLoad=null,viewerGeneration=0,viewerClosing=false,viewerCloseTimer=0,viewerOpenFrame=0;
 function clearViewerImage(){
   ++viewerGeneration;cancelViewerLoad?.();cancelViewerLoad=null;
   viewerMedia.replaceChildren();
   viewerMedia.setAttribute('aria-busy','false');
 }
 function showPhoto(index){
   currentPhoto=(index+photos.length)%photos.length;
   const img=photos[currentPhoto].querySelector('img'),src=img.getAttribute('src');
   clearViewerImage();
   const generation=viewerGeneration;
   viewerMedia.setAttribute('aria-busy','true');
   // Never mutate/recycle a painted image across differing aspect ratios.
   // Decode off-DOM; mount only the latest requested frame in the opaque stage.
   const next=document.createElement('img');
   next.id='concert-viewer-image';next.alt=img.alt;next.draggable=false;next.decoding='async';next.src=src;
   cancelViewerLoad=waitForConcertImage(next,()=>{
     if(generation!==viewerGeneration)return;
     next.dataset.concertImage='ready';viewerMedia.replaceChildren(next);viewerMedia.setAttribute('aria-busy','false');
   },()=>{
     if(generation!==viewerGeneration)return;
     const note=document.createElement('p');note.className='concert-viewer-error';note.textContent='Could not load this photograph. Try navigating back to it.';
     viewerMedia.replaceChildren(note);viewerMedia.setAttribute('aria-busy','false');
   });
   viewerCount.textContent=String(currentPhoto+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
   viewerTitle.textContent=photos[currentPhoto].dataset.caption||img.alt||'Concert frame';
   viewerDescription.textContent=photos[currentPhoto].dataset.description||'';
 }
 photos.forEach((button,index)=>button.addEventListener('click',()=>{
   viewerReturn=button;
   // Use the source card's position for a subtle local expansion, not a cloned image.
   const rect=button.getBoundingClientRect(),bound=(value)=>Math.max(15,Math.min(85,value));
   viewerMedia.style.setProperty('--concert-open-x',bound((rect.left+rect.width*.5)/Math.max(1,innerWidth)*100)+'%');
   viewerMedia.style.setProperty('--concert-open-y',bound((rect.top+rect.height*.5)/Math.max(1,innerHeight)*100)+'%');
   showPhoto(index);viewer.classList.add('viewer-opening');viewer.showModal();document.body.classList.add('concert-viewer-open');
   const present=()=>{viewerOpenFrame=0;if(!viewer.open||viewerClosing)return;viewer.classList.remove('viewer-opening');viewer.classList.add('viewer-presented')};
   if(state.calmMotion||reduce.matches)present();
   else viewerOpenFrame=requestAnimationFrame(()=>{viewerOpenFrame=requestAnimationFrame(present)});
 }));
 function closeConcertViewer(){
   if(!viewer.open||viewerClosing)return;
   if(viewerOpenFrame){cancelAnimationFrame(viewerOpenFrame);viewerOpenFrame=0;}viewer.classList.remove('viewer-opening');
   if(state.calmMotion||reduce.matches){viewer.close();return;}
   viewerClosing=true;viewer.classList.remove('viewer-presented');viewer.classList.add('viewer-closing');
   viewerCloseTimer=setTimeout(()=>{if(viewer.open)viewer.close()},500);
 }
 document.getElementById('concert-viewer-close').addEventListener('click',closeConcertViewer);
 viewer.addEventListener('cancel',event=>{event.preventDefault();closeConcertViewer()});
 document.getElementById('concert-viewer-prev').addEventListener('click',()=>{if(!viewerClosing)showPhoto(currentPhoto-1)});
 document.getElementById('concert-viewer-next').addEventListener('click',()=>{if(!viewerClosing)showPhoto(currentPhoto+1)});
 viewer.addEventListener('keydown',event=>{if(viewerClosing)return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();showPhoto(currentPhoto+(event.key==='ArrowLeft'?-1:1));}});
 viewer.addEventListener('close',()=>{if(viewerOpenFrame){cancelAnimationFrame(viewerOpenFrame);viewerOpenFrame=0;}clearTimeout(viewerCloseTimer);viewerCloseTimer=0;viewerClosing=false;viewer.classList.remove('viewer-presented','viewer-closing','viewer-opening');clearViewerImage();document.body.classList.remove('concert-viewer-open');viewerReturn?.focus({preventScroll:true});});
 document.addEventListener('contextmenu',event=>{if(event.target.closest('.concert-photo,#concert-viewer-image'))event.preventDefault();});
 let scrollFrame=0;
 window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;updateDock(scrollY,false);refreshConcertText();})},{passive:true});
 window.addEventListener('resize',()=>{updateDock(scrollY,true);refreshConcertText();},{passive:true});
 
 document.getElementById('dock-book').addEventListener('click',()=>location.assign(document.getElementById('concert-request').href));
 ['wheel','touchstart'].forEach(name=>window.addEventListener(name,e=>{if(dockEl.contains(e.target)||drawer.contains(e.target))return;dockManualOpen=false;dockNavigationUntil=0;},{passive:true}));
 setDockTabIndex(false);updateDock(scrollY,true);
 const elements=[...document.querySelectorAll('.reveal')];
 if('IntersectionObserver' in window){
    document.body.classList.add('reveal-ready');
    const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target);}}, {rootMargin:desktopMotion.matches?'0px 0px -18% 0px':'0px 0px -5% 0px',threshold:.01});
    elements.forEach(el=>observer.observe(el));
    document.addEventListener('focusin',event=>{const target=event.target.closest?.('.reveal');if(target){target.classList.add('in-view');observer.unobserve(target);}});
    reduce.addEventListener?.('change',()=>{if(reduce.matches){observer.disconnect();document.body.classList.remove('reveal-ready');}});
 }
 function syncSavedAppearance(){
   applyTheme(read(THEME)||'auto');applyAccent(read(ACCENT)||'AUTO');state.calmMotion=reduce.matches||read(MOTION)===true;syncMotion();haptic.checked=read(HAPTIC)!==false;updateDock(scrollY,true);refreshConcertText();syncCursor();
 }
 window.addEventListener('pageshow',event=>{if(event.persisted)syncSavedAppearance();});
 window.addEventListener('storage',e=>{if([THEME,ACCENT,MOTION,HAPTIC,'yuihhh_auto_accent_v1','yuihhh_custom_cursor_v1'].includes(e.key))syncSavedAppearance();});
 document.body.classList.add('app-ready');window.yuiIntroSession?.mark();
})();
