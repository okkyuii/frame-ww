/* =========================================================================
       STORAGE KEYS & SAFE HELPERS
       ========================================================================= */
    const STORAGE_KEY = 'frameww_shoots_v3';
    const LIKES_KEY = 'frameww_shoot_likes_v1';
    const THEME_MODE_KEY = 'frameww_theme_mode_v1';
    const HAPTIC_KEY = 'yuihhh_haptics_v1';

    function safeReadStorage(key) {
      try {
        return JSON.parse(localStorage.getItem(key) || 'null');
      } catch (err) {
        return null;
      }
    }

    function safeWriteStorage(key, val) {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch (err) {
        /* Ignore storage errors inside restricted sandboxes */
      }
    }

    /* =========================================================================
       DEFAULT ARCHIVE (4 Uploaded Cosplay Photos + 7 Wuthering Waves Sets)
       Each photo checks `images/<filename>` first, then `<filename>` at root,
       and cleanly falls back to the animated studio canvas when unavailable.
       ========================================================================= */
    const DEFAULT_HANDLE = '@okkyuii';
    const normalizeCuratedAccent=value=>({"#ff5a2d": "#d94832", "#b39bd5": "#a89bd3", "#d6b66a": "#d4b56a", "#c4b77c": "#d4b56a"})[String(value).toLowerCase()]||value;

    const SHOT_META = {
'84a260a6-8bd3-4c1b-a8b8-57fff0654f2d':['84a260a6-8bd3-4c1b-a8b8-57fff0654f2d','Asahina Mafuyu','#c4b77c','Project SEKAI'],
'yui-3377':['duo','Mortenax Blade','#d94832','HONKAI: STAR RAIL'],
'yui-3375':['duo','Mortenax Blade','#d94832','HONKAI: STAR RAIL'],
'yui-3441':['rose','Rose Kingdom','#a89bd3'],
'yui-3291':['shinobu','Shinobu Kocho','#b39bd5'],
'yui-3244':['cipher','Cipher','#d6b66a'],
'yui-3166':['marine','Houshou Marine','#e64b72'],
'yui-3353':['golden','Amo Empool','#dda55e'],
'yui-3271':['detail','Dan Heng','#51aeb2','HONKAI: STAR RAIL']
};
function cameraLabel(c={}){return [c.iso?'ISO '+c.iso:'',c.shutter?(c.shutter<1?'1/'+Math.round(1/c.shutter)+'s':Number(c.shutter.toFixed(3))+'s'):'',c.aperture?'f/'+Number(c.aperture.toFixed(1)):''].filter(Boolean).join(' · ');}
const SERIES_BY_PHOTO={"yui-3353": "Gachiakuta", "yui-3441": "Uma Musume", "yui-3377": "Honkai: Star Rail", "yui-3375": "Honkai: Star Rail", "yui-3271": "Honkai: Star Rail", "84a260a6-8bd3-4c1b-a8b8-57fff0654f2d": "Project SEKAI", "yui-3291": "Demon Slayer: Kimetsu no Yaiba", "yui-3244": "Honkai: Star Rail", "yui-3166": "Hololive"};
const LEGACY_SHOOT_CATEGORIES=new Set(["cosplay portraits", "cinematic", "convention", "detail shots", "group cosplay"]);
function makeShoots(photos){
 const groups=new Map();
 for(const p of photos){
 const [id,title,accent,series]=SHOT_META[p.id]||[p.id,p.title,'#c4b77c'];
 const rawCategory=String(p.category||'').trim();const category=rawCategory.toLowerCase()==='hololive'?'Hololive':rawCategory;const isLegacy=LEGACY_SHOOT_CATEGORIES.has(category.toLowerCase())||(p.id==='yui-3441'&&category.toLowerCase()==='arknights');const seriesLabel=category&&!isLegacy?category:(SERIES_BY_PHOTO[p.id]||series||'Series not specified');
 if(!groups.has(id))groups.set(id,{id,title,subtitle:seriesLabel,series:seriesLabel,year:'',cosplayer:DEFAULT_HANDLE,role:'COSPLAY PHOTOGRAPHY',location:'',photo:p.src,photoPos:'center',accent,accentRGB:[1,3,5].map(i=>parseInt(accent.slice(i,i+2),16)),bgDark:'#111410',bgGlow:'#303a2b',lore:p.title+' — original cosplay photography by Yamada Yui.',iso:p.camera?.iso??'',shutter:p.camera?.shutter?(p.camera.shutter<1?'1/'+Math.round(1/p.camera.shutter)+'s':p.camera.shutter+'s'):'',aperture:p.camera?.aperture?'f/'+p.camera.aperture:'',focal:'',lights:'',frames:[],props:[],palette:[],testimonials:[]});
 groups.get(id).frames.push({cat:p.category==='Cinematic'?'ACTION':'PORTRAIT',label:p.title,exif:cameraLabel(p.camera),span:p.orientation==='landscape'?'photo-landscape':'photo-portrait',photo:p.src,photoPos:'center'});
 }
 // Curated featured positions: only existing shoots are ranked, so removing
 // the temporary Mafuyu photo never produces a placeholder or stale entry.
 const featuredOrder=['duo','84a260a6-8bd3-4c1b-a8b8-57fff0654f2d'];
 const rank=id=>{const i=featuredOrder.indexOf(id);return i<0?featuredOrder.length:i;};
 return [...groups.values()].sort((a,b)=>rank(a.id)-rank(b.id));
}
const DEFAULT_SHOOTS = [];
/* Hydrate saved shoots safely so partial or older storage records never crash render */
    function hydrateShootRecord(s, fallbackIdx) {
      const fallback = DEFAULT_SHOOTS.find(d => d.id === (s && s.id)) || DEFAULT_SHOOTS[fallbackIdx % DEFAULT_SHOOTS.length];
      if (!s || typeof s !== 'object') return { ...fallback };
      const safeAccent = (typeof s.accent === 'string' && s.accent.trim()) ? s.accent : fallback.accent;
      return {
        ...fallback,
        ...s,
        accent: safeAccent,
        accentRGB: Array.isArray(s.accentRGB) && s.accentRGB.length === 3 ? s.accentRGB : fallback.accentRGB,
        cosplayer: (!s.cosplayer || s.cosplayer === '@YOURHANDLE') ? DEFAULT_HANDLE : s.cosplayer,
        frames: Array.isArray(s.frames) && s.frames.length > 0 ? s.frames : fallback.frames,
        props: Array.isArray(s.props) ? s.props : fallback.props,
        palette: Array.isArray(s.palette) ? s.palette : fallback.palette,
        testimonials: Array.isArray(s.testimonials) && s.testimonials.length > 0 ? s.testimonials : fallback.testimonials
      };
    }

    const hydratedShoots = [];

    /* =========================================================================
       APPLICATION STATE
       ========================================================================= */
    const state = {
      shoots: hydratedShoots,
      handle: DEFAULT_HANDLE,
      idx: 0,
      tIdx: 0,
      filter: 'ALL',
      labTab: 'LIGHTING',
      accentOverride: (()=>{const value=normalizeCuratedAccent(safeReadStorage('yuihhh_accent_v1'));return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:'AUTO'})(),
      marqueeOn: true,
      scrubOn: true,
      peakFxOn: true,
      cursorOn: safeReadStorage('yuihhh_custom_cursor_v1')!==false,
      calmMotion: (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || safeReadStorage('yuihhh_calm_motion_v1')===true,
      blackFirst: false,
      lbIdx: 0,
      activePkg: 'MINI CON SET',
      customHero: {},
      customBC: {},
      customGallery: {},
      customRaw: {},
      customFinal: {},
      customPortrait: {},
      scroll: { y: 0, lastY: 0, vel: 0 },
      marquee: { x1: 0, x2: -600 },
      cursor: { x: 0, y: 0, tx: -120, ty: -120 },
      bcDrag: { active: false, startY: 0, deltaY: 0 },
      baPercent: 50,
      rigNodes: [
        { id: 'KEY', label: 'KEY', x: 0.24, y: 0.34, color: '#ffe5bd' },
        { id: 'RIM', label: 'RIM', x: 0.78, y: 0.24, color: '#ff7048' },
        { id: 'HAIR', label: 'HAIR', x: 0.50, y: 0.16, color: '#b4e4ff' },
        { id: 'HAZE', label: 'HAZE', x: 0.20, y: 0.72, color: '#9ca3af' },
        { id: 'CAM', label: 'CAM', x: 0.50, y: 0.84, color: '#ffffff' }
      ]
    };

    function escapeHtml(str) {
      return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    function getCur() { return state.shoots[state.idx % state.shoots.length]; }
    function getNext() { return state.shoots[(state.idx + 1) % state.shoots.length]; }
    function getPrev() { return state.shoots[(state.idx - 1 + state.shoots.length) % state.shoots.length]; }

    function hexToRGB(hex) {
      const clean = String(hex || '#d94832').replace('#', '');
      const full = clean.length === 3
        ? clean.split('').map(c => c + c).join('')
        : clean.padEnd(6, '0').slice(0, 6);
      const n = parseInt(full, 16);
      if (Number.isNaN(n)) return [217, 72, 50];
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function getContrastInk(hex) {
      const [r, g, b] = hexToRGB(hex).map(v => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      return lum > 0.34 ? '#121410' : '#f4f6f2';
    }

    const THEME_META_COLORS = { sage: '#d8dbd4', paper: '#f4f2ee', dark: '#0d0f0c', cream: '#ece7da' };
    function syncThemeMeta(theme) {
      const meta = document.getElementById('meta-theme-color');
      if (meta && THEME_META_COLORS[theme]) meta.setAttribute('content', THEME_META_COLORS[theme]);
    }

    function syncHandleUI() {
      const heroCosp = document.getElementById('hero-cosplayer');
      if (heroCosp) heroCosp.textContent = 'Yamada Yui · '+state.handle;
      document.querySelectorAll('.sync-handle').forEach(el => { el.textContent = state.handle; });
    }

    /* =========================================================================
       PHOTO LOADER WITH MULTI-PATH PROBE & CLEAN CANVAS FALLBACK
       Never flashes a broken image icon: keeps canvas visible until onload fires
       ========================================================================= */
    // Small-screen/WebKit-safe swap: preload off-DOM, retain the last decoded image,
    // and only reveal a replacement when its pixels and aspect ratio are ready.
    function setPhotoRatio(imgEl,ratio){
      imgEl.parentElement.style.setProperty('--photo-ratio',ratio);
      if(imgEl.id==='hero-img')document.getElementById('hero-stage-shell')?.style.setProperty('--hero-photo-ratio',ratio);
    }
    const smallPhotoMode=()=>window.matchMedia('(max-width: 850px), (pointer: coarse)').matches;
    function stablePhoto(imgEl,canvasEl,sources){
      const previous=imgEl.getAttribute('src'),ready=imgEl.complete&&imgEl.naturalWidth>0&&!imgEl.classList.contains('hidden')&&!imgEl.classList.contains('photo-awaiting');
      if(sources[0]===previous&&ready){if(imgEl.dataset.pendingPhoto){imgEl.dataset.loadToken='cancel-'+Date.now()+'-'+Math.random();delete imgEl.dataset.pendingPhoto;}return;}
      if(imgEl.dataset.pendingPhoto===sources[0]&&sources.length)return;
      const token=String(Date.now())+'-'+Math.random().toString(36).slice(2);imgEl.dataset.loadToken=token;imgEl.dataset.pendingPhoto=sources[0]||'';
      imgEl.onload=null;imgEl.onerror=null;imgEl.getAnimations?.().forEach(a=>a.cancel());canvasEl?.classList.add('hidden');
      if(!ready){imgEl.classList.remove('hidden');imgEl.classList.add('photo-awaiting');if(imgEl.id==='lb-img')setLightboxPhotoState('loading');}
      let attempt=0;
      const fail=()=>{if(imgEl.dataset.loadToken!==token)return;delete imgEl.dataset.pendingPhoto;imgEl.classList.add('photo-awaiting');imgEl.removeAttribute('src');if(imgEl.id==='lb-img')setLightboxPhotoState('error');};
      function next(){
        if(imgEl.dataset.loadToken!==token)return;
        if(attempt>=sources.length){fail();return;}
        const candidate=sources[attempt++],preload=new Image();
        preload.onload=async()=>{
          try{if(preload.decode)await preload.decode();}catch{};
          if(imgEl.dataset.loadToken!==token)return;
          if(!preload.naturalWidth||!preload.naturalHeight){next();return;}
          setPhotoRatio(imgEl,preload.naturalWidth/preload.naturalHeight);
          imgEl.src=candidate;imgEl.classList.remove('hidden','photo-awaiting');delete imgEl.dataset.pendingPhoto;
          if(imgEl.id==='lb-img'){setLightboxPhotoState('ready');scheduleLightboxFit();}
          if(imgEl.id==='bc-img'&&ready&&previous!==candidate&&!state.calmMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof imgEl.animate==='function'){
            // The new image is decoded; animate only its opacity, never its size or shape.
            imgEl.getAnimations?.().forEach(a=>a.cancel());
            imgEl.animate([{opacity:.68},{opacity:1}],{duration:430,easing:'cubic-bezier(.22,.75,.25,1)'});
          }
        };
        preload.onerror=next;preload.src=candidate;
      }
      next();
    }
    // Public preview protection is deliberately scoped to photograph surfaces.
    // Clients' unlocked galleries, normal links, text selection and download
    // buttons are unaffected. This deters native Save Image, not screenshots
    // or downloading publicly accessible source URLs.
    const PUBLIC_PHOTO_SURFACE='#hero-stage-frame,.stage-photo,#gallery-grid .gallery-card,#lightbox-modal #lb-img,#lightbox-modal #lb-canvas,#next-shoot-card .next-card-media,#ba-final-img,#ba-raw-img,#t-portrait-img';
    function guardPublicPhoto(event){
      if(event.target instanceof Element && event.target.closest(PUBLIC_PHOTO_SURFACE))event.preventDefault();
    }
    document.addEventListener('contextmenu',guardPublicPhoto,{capture:true});
    document.addEventListener('dragstart',guardPublicPhoto,{capture:true});

    function applyPhotoWithFallback(imgEl, canvasEl, src, opts) {
      if(imgEl)imgEl.draggable=false;
      if (!imgEl) return;
      const o = opts || {};
      imgEl.classList.toggle('ba-simulated-raw', !!o.simulatedRaw);
      imgEl.style.objectPosition = o.pos || '50% 26%';

      const sources = (Array.isArray(src) ? src : (src ? [src] : [])).filter(Boolean);
      if(smallPhotoMode()||imgEl.id==='bc-img'){stablePhoto(imgEl,canvasEl,sources);return;}
      if(!canvasEl)return;
      const previousSrc=imgEl.getAttribute('src');
      if(sources[0]===previousSrc && imgEl.complete && imgEl.naturalWidth>0 && !imgEl.classList.contains('hidden')){
        if(imgEl.id==='lb-img'){setLightboxPhotoState('ready');scheduleLightboxFit();}
        return;
      }
      const token = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      imgEl.dataset.loadToken = token;

      // Default to animated canvas underneath until an image verifies as loaded
      imgEl.classList.add('hidden');
      canvasEl.classList.add('hidden');
      if(imgEl.id==='lb-img') setLightboxPhotoState('loading');

      if (!sources.length) {
        if(imgEl.id==='lb-img') setLightboxPhotoState('error');
        imgEl.onload = null;
        imgEl.onerror = null;
        return;
      }

      let attempt = 0;
      const tryNext = () => {
        if (imgEl.dataset.loadToken !== token) return;
        if (attempt >= sources.length) {
          if(imgEl.id==='lb-img') setLightboxPhotoState('error');
          imgEl.classList.add('hidden');
          canvasEl.classList.add('hidden');
          return;
        }
        const candidate = sources[attempt++];
        imgEl.onload = () => {
          if (imgEl.dataset.loadToken !== token) return;
          imgEl.classList.remove('hidden');
          canvasEl.classList.add('hidden');
          if(imgEl.naturalWidth && imgEl.naturalHeight) setPhotoRatio(imgEl,imgEl.naturalWidth/imgEl.naturalHeight);
          if(imgEl.id==='lb-img') {
            setLightboxPhotoState('ready');
            scheduleLightboxFit();
            if(previousSrc!==candidate && !state.calmMotion && typeof imgEl.animate==='function'){
              imgEl.getAnimations?.().forEach(a=>a.cancel());
              imgEl.animate([{opacity:.15},{opacity:1}],{duration:260,easing:'ease-out'});
            }
          }else if(previousSrc!==candidate && !state.calmMotion && (imgEl.id==='hero-img'||imgEl.id==='bc-img')){
            imgEl.getAnimations().forEach(a=>a.cancel());
            imgEl.animate([{opacity:.15,transform:'translateY(5px) scale(.99)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:imgEl.id==='hero-img'?940:660,easing:'cubic-bezier(.22,1,.36,1)'});
          }
        };
        imgEl.onerror = () => {
          if (imgEl.dataset.loadToken !== token) return;
          tryNext();
        };
        if (imgEl.getAttribute('src') === candidate && imgEl.complete) {
          if (imgEl.naturalWidth > 0) imgEl.onload();
          else tryNext();
        } else {
          imgEl.src = candidate;
        }
      };

      tryNext();
    }

    /* =========================================================================
       CLIPBOARD, TOAST, TEXT & PARTICLE HELPERS
       ========================================================================= */
    function copyTextSafe(text, toastMsg) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(toastMsg || 'COPIED');
        }).catch(() => fallbackCopy(text, toastMsg));
        return;
      }
      fallbackCopy(text, toastMsg);
    }
    function fallbackCopy(text, toastMsg) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast(toastMsg || 'COPIED');
      } catch (err) {
        showToast('COPY FAILED');
      }
    }

    let toastTimer = null;
    function showToast(msg, icon) {
      const el = document.getElementById('toast');
      const txt = document.getElementById('toast-text');
      const ic = document.getElementById('toast-icon');
      if (!el) return;
      if (txt) txt.textContent = msg;
      else el.textContent = msg;
      if (ic) {
        ic.classList.add('is-swapped');
        setTimeout(() => {
          ic.textContent = icon || (msg.includes('FAILED') || msg.includes('ENTER') ? '!' : '✓');
          ic.classList.remove('is-swapped');
        }, 110);
      }
      el.classList.remove('opacity-0', '-translate-y-4', 'scale-95');
      el.classList.add('opacity-100', 'translate-y-0', 'scale-100');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.classList.add('opacity-0', '-translate-y-4', 'scale-95');
        el.classList.remove('opacity-100', 'translate-y-0', 'scale-100');
      }, 2100);
    }

    function applySplitText(el, text) {
      if (!el) return;
      const source = (text !== undefined) ? text : (el.dataset.rawSplit || el.textContent);
      const clean = String(source || '').trim().replace(/\s+/g, ' ');
      el.dataset.rawSplit = clean;
      el.setAttribute('aria-label',clean);
      el.innerHTML = '';
      let charIndex = 0;
      const words = clean ? clean.split(' ') : [];
      words.forEach((word, wIdx) => {
        const wordWrap = document.createElement('span');
        wordWrap.className = 'split-word';
        wordWrap.style.setProperty('--wi',String(wIdx));
        wordWrap.setAttribute('aria-hidden','true');
        Array.from(word).forEach(ch => {
          const s = document.createElement('span');
          s.className = 'split-char';
          if(el.id==='btn-wordmark'&&ch==='.')s.classList.add('wordmark-dot');
          s.style.setProperty('--ci', String(charIndex));
          s.style.transitionDelay = `${Math.min(charIndex * 24, 460)}ms`;
          s.textContent = ch;
          wordWrap.appendChild(s);
          charIndex += 1;
        });
        el.appendChild(wordWrap);
        if (wIdx < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
    }

    function applyScrollScrubWords(el, text, options) {
      if (!el) return;
      const hangQuote = !!(options && options.hangQuote);
      let clean = String(text || '').trim().replace(/\s+/g, ' ');
      let hadQuotes = false;
      if (hangQuote) {
        if (/^["“”]/.test(clean)) { hadQuotes = true; clean = clean.replace(/^["“”]\s*/, ''); }
        if (/["“”]$/.test(clean)) { clean = clean.replace(/\s*["“”]$/, '') + '\u201D'; }
      }
      el.dataset.rawText = clean;
      el.innerHTML = '';
      if (hangQuote && hadQuotes) {
        const openQ = document.createElement('span');
        openQ.className = 'hang-open-quote';
        openQ.setAttribute('aria-hidden', 'true');
        openQ.textContent = '\u201C';
        el.appendChild(openQ);
      }
      const words = clean ? clean.split(' ') : [];
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.className = 'scrub-word';
        span.textContent = word;
        span.dataset.scrubIdx = String(i);
        el.appendChild(span);
        if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
    }

    function updateScrubTexts() {
      const vh = window.innerHeight || 800;
      document.querySelectorAll('[data-scrub-text="true"]').forEach(el => {
        if (el.contentEditable === 'true' || !el.getClientRects().length) return;
        const words = el.querySelectorAll('.scrub-word');
        const hangQ = el.querySelector('.hang-open-quote');
        if (!words.length) return;
        if (!state.scrubOn || state.calmMotion) {
          words.forEach(w => { w.style.opacity = '0.94'; w.style.transform = 'none'; });
          if (hangQ) hangQ.style.opacity = '0.94';
          return;
        }
        const rect = el.getBoundingClientRect();
        const start = vh * 0.94;
        const end = vh * 0.36;
        const progress = Math.max(0, Math.min(1, (start - rect.top) / Math.max(1, start - end)));
        const total = words.length;
        if (hangQ) hangQ.style.opacity = (0.28 + Math.min(1, progress * 3.5) * 0.72).toFixed(3);
        words.forEach((w, idx) => {
          const threshold = idx / Math.max(1, total);
          const local = Math.max(0, Math.min(1, (progress - threshold * 0.72) / 0.28));
          w.style.opacity = (0.22 + local * 0.78).toFixed(3);
          w.style.transform = `translate3d(0, ${((1 - local) * 10).toFixed(1)}px, 0)`;
        });
      });
    }

    function spawnPeakBurst(x, y, color) {
      if (!state.peakFxOn || state.calmMotion) return;
      const layer = document.getElementById('peak-burst-layer');
      if (!layer) return;
      const palette = [color || '#ff8c3a', '#ff5a2d', '#ffffff'];
      for (let i = 0; i < 16; i += 1) {
        const dot = document.createElement('span');
        dot.className = 'peak-burst-particle';
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
        const dist = 34 + Math.random() * 68;
        dot.style.left = `${x}px`;
        dot.style.top = `${y}px`;
        dot.style.background = palette[i % palette.length];
        dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
        dot.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
        dot.style.setProperty('--dur', `${540 + Math.random() * 340}ms`);
        layer.appendChild(dot);
        setTimeout(() => dot.remove(), 960);
      }
    }

    function spawnConfettiBurst(x, y) {
      if (!state.peakFxOn || state.calmMotion) return;
      const layer = document.getElementById('peak-burst-layer');
      if (!layer) return;
      const colors = [getCur().accent, '#ff8c3a', '#3dd69b', '#5ee6f5', '#f4f6f2'];
      for (let i = 0; i < 24; i += 1) {
        const piece = document.createElement('span');
        piece.className = 'confetti-piece';
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = 60 + Math.random() * 140;
        piece.style.left = `${x}px`;
        piece.style.top = `${y}px`;
        piece.style.background = colors[i % colors.length];
        piece.style.setProperty('--dx', `${Math.cos(angle) * speed}px`);
        piece.style.setProperty('--dy', `${Math.sin(angle) * speed + 140}px`);
        piece.style.setProperty('--rot', `${(Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360)}deg`);
        piece.style.setProperty('--dur', `${760 + Math.random() * 420}ms`);
        layer.appendChild(piece);
        setTimeout(() => piece.remove(), 1250);
      }
    }

    // Motion feedback is cancelable: the newest value wins without a forced
    // layout read or an accumulation of stale label animations.
    const counterMotions=new WeakMap(), labelSwaps=new WeakMap();
    const systemReduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionAllowed=()=>!state.calmMotion&&!systemReduce.matches;
    function triggerPopIn(el) {
      if (!el) return;
      counterMotions.get(el)?.cancel();
      if (!motionAllowed() || typeof el.animate!=='function') return;
      const animation=el.animate([{opacity:.68,transform:'translateY(2px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:180,easing:'cubic-bezier(.2,.75,.25,1)'});
      counterMotions.set(el,animation);
      animation.onfinish=()=>{if(counterMotions.get(el)===animation)counterMotions.delete(el);};
    }

    function swapTextLabel(el,newText) {
      if (!el) return;
      const previous=labelSwaps.get(el);
      if(previous?.text===newText)return;
      if(previous){clearTimeout(previous.timer);labelSwaps.delete(el);}
      el.classList.remove('is-swapping');
      if(el.textContent===newText)return;
      if(!motionAllowed()){el.textContent=newText;return;}
      el.classList.add('is-swapping');
      const timer=setTimeout(()=>{
        if(labelSwaps.get(el)?.timer!==timer)return;
        el.textContent=newText;el.classList.remove('is-swapping');labelSwaps.delete(el);
      },100);
      labelSwaps.set(el,{timer,text:newText});
    }

    /* =========================================================================
       CANVAS RENDERER (Fallback Plates + Lighting Mood Preview)
       ========================================================================= */
    function ensureCanvasSize(canvas) {
      if (!canvas) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(10, Math.round(rect.width * dpr));
      const h = Math.max(10, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return { ctx: canvas.getContext('2d'), w: w, h: h, dpr: dpr };
    }

    function drawShootPlate(canvas, shoot, t, variant, opts) {
      const sized = ensureCanvasSize(canvas);
      if (!sized || !shoot) return;
      const { ctx, w, h } = sized;
      const rawMode = !!(opts && opts.rawMode);
      const mono = !!(opts && opts.mono);
      const [ar, ag, ab] = shoot.accentRGB || [255, 90, 45];
      const v = variant || 0;
      const rigKey = state.rigNodes[0];

      ctx.save();
      ctx.fillStyle = rawMode ? '#1c1d1b' : (mono ? '#111210' : shoot.bgDark);
      ctx.fillRect(0, 0, w, h);

      const lx = (rigKey ? rigKey.x : 0.7) * w + Math.sin(t * 0.55 + v) * w * 0.04;
      const ly = (rigKey ? rigKey.y : 0.35) * h + Math.cos(t * 0.45 + v * 0.7) * h * 0.04;
      const bgGrad = ctx.createRadialGradient(lx, ly, w * 0.03, lx, ly, Math.max(w, h) * 0.75);
      if (mono) {
        bgGrad.addColorStop(0, 'rgba(225,228,222,0.52)');
        bgGrad.addColorStop(0.5, 'rgba(80,82,78,0.22)');
        bgGrad.addColorStop(1, 'rgba(10,11,10,0.95)');
      } else if (rawMode) {
        bgGrad.addColorStop(0, 'rgba(145,148,142,0.34)');
        bgGrad.addColorStop(0.6, 'rgba(72,74,70,0.18)');
        bgGrad.addColorStop(1, 'rgba(24,25,23,0.96)');
      } else {
        bgGrad.addColorStop(0, `rgba(${ar},${ag},${ab},0.56)`);
        bgGrad.addColorStop(0.42, shoot.bgGlow);
        bgGrad.addColorStop(1, shoot.bgDark);
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = mono ? 'rgba(255,255,255,0.22)' : (rawMode ? 'rgba(210,212,208,0.12)' : `rgba(${ar},${ag},${ab},0.28)`);
      ctx.lineWidth = Math.max(1.2, w * 0.0022);
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        const phase = t * (0.4 + i * 0.15) + v * 1.4 + i * 1.1;
        const baseY = h * (0.28 + i * 0.24);
        for (let x = 0; x <= w; x += w / 28) {
          const y = baseY + Math.sin(x * 0.009 + phase) * h * 0.11 + Math.cos(x * 0.004 - phase) * h * 0.05;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      const cx = (opts && opts.align === 'right') ? w * 0.67 : w * (0.48 + ((v % 3) - 1) * 0.1);
      const cy = h * 0.52;
      const figR = Math.min(w, h) * 0.23;

      const rimG = ctx.createRadialGradient(cx, cy - figR * 0.3, figR * 0.18, cx, cy, figR * 1.9);
      if (mono) {
        rimG.addColorStop(0, 'rgba(240,242,238,0.28)');
        rimG.addColorStop(1, 'rgba(0,0,0,0)');
      } else if (rawMode) {
        rimG.addColorStop(0, 'rgba(170,172,168,0.16)');
        rimG.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        rimG.addColorStop(0, `rgba(${ar},${ag},${ab},0.48)`);
        rimG.addColorStop(1, `rgba(${ar},${ag},${ab},0)`);
      }
      ctx.fillStyle = rimG;
      ctx.beginPath();
      ctx.arc(cx, cy, figR * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rawMode ? '#2b2d2a' : '#090a09';
      ctx.beginPath();
      ctx.ellipse(cx, cy + figR * 0.92, figR * 0.98, figR * 1.18, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(cx + figR * 0.98, h * 1.05);
      ctx.lineTo(cx - figR * 0.98, h * 1.05);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy - figR * 0.36, figR * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = mono ? 'rgba(255,255,255,0.68)' : (rawMode ? 'rgba(180,182,178,0.34)' : `rgba(${ar},${ag},${ab},0.88)`);
      ctx.lineWidth = Math.max(1.8, w * 0.003);
      ctx.beginPath();
      ctx.arc(cx, cy - figR * 0.36, figR * 0.43, -Math.PI * 0.85, Math.PI * 0.25);
      ctx.stroke();

      const count = 20;
      for (let i = 0; i < count; i += 1) {
        const seed = i * 97.31 + v * 19.7;
        const px = ((seed * 13.7 + t * (16 + (i % 5) * 6)) % (w + 60)) - 30;
        const py = h - ((seed * 21.3 + t * (20 + (i % 4) * 9)) % (h + 60)) + 30;
        const pr = (1.2 + (i % 4) * 1.3) * (w / 900);
        const alpha = 0.22 + (i % 5) * 0.13;
        ctx.fillStyle = mono
          ? `rgba(255,255,255,${alpha})`
          : (rawMode ? `rgba(170,170,168,${alpha * 0.45})` : `rgba(${ar},${ag},${ab},${alpha})`);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1, pr), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawMoodPreview(t) {
      const canvas = document.getElementById('lab-mood-canvas');
      const sized = ensureCanvasSize(canvas);
      if (!sized) return;
      const { ctx, w, h } = sized;
      const shoot = getCur();
      const [ar, ag, ab] = shoot.accentRGB || [255, 90, 45];
      const key = state.rigNodes[0];
      const rim = state.rigNodes[1];
      const hair = state.rigNodes[2];
      const haze = state.rigNodes[3];

      ctx.fillStyle = '#0c0e0c';
      ctx.fillRect(0, 0, w, h);

      const hazeDist = Math.hypot(haze.x - 0.5, haze.y - 0.5);
      const hazeStrength = Math.max(0.14, 0.52 - hazeDist * 0.65);
      const bg = ctx.createRadialGradient(w * haze.x, h * haze.y, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.9);
      bg.addColorStop(0, `rgba(${ar},${ag},${ab},${hazeStrength.toFixed(2)})`);
      bg.addColorStop(1, 'rgba(10,12,10,0.98)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.56;
      const r = Math.min(w, h) * 0.22;
      const kg = ctx.createRadialGradient(w * key.x, h * key.y, 4, cx, cy, r * 2.1);
      kg.addColorStop(0, 'rgba(255,235,205,0.62)');
      kg.addColorStop(1, 'rgba(255,235,205,0)');
      ctx.fillStyle = kg;
      ctx.fillRect(0, 0, w, h);

      const rg = ctx.createRadialGradient(w * rim.x, h * rim.y, 4, cx, cy, r * 1.9);
      rg.addColorStop(0, `rgba(${ar},${ag},${ab},0.74)`);
      rg.addColorStop(1, `rgba(${ar},${ag},${ab},0)`);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#090a09';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.85, r * 0.95, r * 1.1, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.35, r * 0.42, 0, Math.PI * 2);
      ctx.fill();

      const rimAngle = Math.atan2(rim.y - 0.5, rim.x - 0.5);
      ctx.strokeStyle = shoot.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.35, r * 0.44, rimAngle - 0.9, rimAngle + 0.9);
      ctx.stroke();

      const hairAngle = Math.atan2(hair.y - 0.5, hair.x - 0.5);
      ctx.strokeStyle = 'rgba(210,235,255,0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.35, r * 0.43, hairAngle - 0.65, hairAngle + 0.65);
      ctx.stroke();

      const kDeg = Math.round(((Math.atan2(key.y - 0.5, key.x - 0.5) * 180) / Math.PI + 360) % 360);
      const hazePct = Math.round(hazeStrength * 100);
      const summary = document.getElementById('lab-mood-summary');
      if (summary) summary.textContent = `KEY ${kDeg}° · RIM ${shoot.title.toUpperCase()} · HAZE ${hazePct}%`;
    }

    /* =========================================================================
       SCROLL OBSERVERS, ACCENT & RENDER PIPELINE
       ========================================================================= */
    const desktopMotion = matchMedia('(min-width: 851px) and (hover: hover) and (pointer: fine)');
    // The local comparison can restore the previous early reveal behavior.
    const scrollRevealMode=new URLSearchParams(location.search).get('scroll-reveal');
    const scrollRevealOn=scrollRevealMode!=='off';
    const scrollRevealQuick=scrollRevealMode==='quick';
    const scrollRevealAvailable=scrollRevealOn&&'IntersectionObserver' in window;
    if(scrollRevealAvailable){document.body.dataset.scrollReveal='on';document.body.dataset.scrollRevealSpeed=scrollRevealQuick?'quick':'slow';document.body.dataset.scrollRevealPace=scrollRevealMode==='medium'?'medium':'cinematic';}
    const io = ('IntersectionObserver' in window)
      ? new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {entry.target.classList.add('in-view');io.unobserve(entry.target);}
          });
        }, scrollRevealAvailable?{rootMargin:scrollRevealQuick?'0px 0px -3% 0px':'0px 0px -12% 0px',threshold:0.01}:{threshold:0.14})
      : null;

    const desktopIO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting){entry.target.classList.add('in-view');desktopIO.unobserve(entry.target);}
      });
    }, scrollRevealAvailable?{rootMargin:scrollRevealQuick?'0px 0px -5% 0px':'0px 0px -18% 0px',threshold:0.01}:{rootMargin:'240px 0px 240px 0px',threshold:0}) : null;
    // Lens-focus reveal: the actual text remains in place, with a staggered optical focus.
    const focusObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if(desktopMotion.matches||target.classList.contains('char-reveal')){
          if(isIntersecting){target.classList.add('focus-active');focusObserver.unobserve(target);}
        }else target.classList.toggle('focus-active',isIntersecting);
      });
    },{threshold:.12}) : null;

    function prepareFocusText(el, value) {
      if(!el)return;
      const raw=String(value!==undefined?value:el.textContent).trim();
      if(el.dataset.focusText===raw && el.querySelector('.focus-word'))return;
      el.dataset.focusText=raw;
      el.classList.add('lens-text');
      const characterReveal=el.matches('#hero-title,#bc-active,#studio-headline,#client-access .client-title,#footer-heading,#next-shoot-title');
      el.classList.toggle('char-reveal',characterReveal);
      if(characterReveal)el.classList.remove('focus-active');
      if(el.matches('h1,h2,h3,button'))el.setAttribute('aria-label',raw);
      const frag=document.createDocumentFragment();
      let index=0,characterIndex=0;
      const graphemes = part => typeof Intl.Segmenter==='function' ? [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(part)].map(x=>x.segment) : Array.from(part);
      const characterCount=Math.max(1,graphemes(raw.replace(/\s+/g,'')).length-1);
      const characterDelay=Math.min(36,530/characterCount);
      const totalWords=raw.split(/\s+/).filter(Boolean).length;
      raw.split(/(\s+)/).forEach(part=>{
        if(!part)return;
        if(/^\s+$/.test(part)){frag.append(document.createTextNode(part));return;}
        const word=document.createElement('span');
        const ink=document.createElement('span');
        word.className='focus-word';
        ink.className='focus-ink';
        if(characterReveal){
          for(const letter of graphemes(part)){const ch=document.createElement('span');ch.className='focus-char';ch.textContent=letter;ch.style.setProperty('--char-delay',Math.round(characterIndex++*characterDelay)+'ms');ink.append(ch);}
        }else ink.textContent=part;
        word.style.setProperty('--word-strength',(2.5+6.5*(totalWords===1?1:index/(totalWords-1))).toFixed(2)+'px');
        word.style.setProperty('--focus-delay',Math.min(index++*74,580)+'ms');
        if(el.matches('h1,h2,h3,button'))word.setAttribute('aria-hidden','true');
        word.append(ink);frag.append(word);
      });
      el.replaceChildren(frag);
      // Observe again on first preparation; a visible title gets a fresh animation on content changes.
      if(focusObserver)focusObserver.observe(el);
      else el.classList.add('focus-active');
    }

    // English remains the semantic heading. Japanese is a fitted second layer,
    // revealed by mouse hover or a deliberate touch / keyboard toggle.
    const HERO_JAPANESE_NAMES={"Mortenax Blade": "千冶・刃", "Asahina Mafuyu": "朝比奈まふゆ", "Rose Kingdom": "ローズキングダム", "Amo Empool": "アモ・エンプール", "Shinobu Kocho": "胡蝶しのぶ", "Dan Heng": "丹恒", "Cipher": "サフェル", "Houshou Marine": "宝鐘マリン"};
    const heroLanguageWrap=document.getElementById('hero-title-swap');
    const heroJapaneseText=document.getElementById('hero-title-jp');
    const heroLanguageButton=document.getElementById('hero-title-language');
    let heroLanguagePinned=false,heroLanguageHovered=false,heroLanguageTitle='',heroPointerType='';
    function updateHeroLanguage(){
      const japanese=!heroLanguageButton.hidden&&(heroLanguagePinned||heroLanguageHovered);
      heroLanguageWrap.dataset.language=japanese?'ja':'en';
      heroLanguageButton.setAttribute('aria-pressed',String(heroLanguagePinned));
    }
    function syncHeroJapanese(title){
      if(heroLanguageTitle===title)return;
      heroLanguageTitle=title;heroLanguagePinned=false;heroLanguageHovered=false;
      const japanese=HERO_JAPANESE_NAMES[title]||'';
      heroJapaneseText.textContent=japanese;heroJapaneseText.hidden=!japanese;
      heroLanguageButton.hidden=!japanese;
      heroLanguageButton.setAttribute('aria-label',japanese?'Toggle Japanese name: '+japanese:'Japanese name unavailable');
      updateHeroLanguage();
    }
    heroLanguageWrap.addEventListener('pointerenter',event=>{
      if(event.pointerType==='mouse'||event.pointerType==='pen'&&event.buttons===0){heroLanguageHovered=true;updateHeroLanguage();}
    });
    heroLanguageWrap.addEventListener('pointerleave',event=>{
      if(event.pointerType==='mouse'||event.pointerType==='pen'){heroLanguageHovered=false;updateHeroLanguage();}
    });
    heroLanguageButton.addEventListener('pointerdown',event=>{heroPointerType=event.pointerType;});
    heroLanguageButton.addEventListener('click',event=>{
      if(event.detail===0||heroPointerType!=='mouse'){heroLanguagePinned=!heroLanguagePinned;heroLanguageHovered=false;updateHeroLanguage();}
    });
    heroLanguageButton.addEventListener('keydown',event=>{
      if(event.key==='Escape'){heroLanguagePinned=false;heroLanguageHovered=false;updateHeroLanguage();}
    });

    function syncFocusText() {
      document.querySelectorAll('#hero-title,#hero-subtitle,#bc-active,#studio-headline,#studio-tagline,#studio-about,#gallery-section .client-description,#client-access .client-title,#client-access .client-description,#footer-heading,#next-shoot-title').forEach(el=>prepareFocusText(el));
    }

    function observeAllReveals() {
      document.querySelectorAll('.reveal-up, .reveal-solid, .reveal-split, .gallery-card, .rule-x, .rule-y, .exif-cell, .footer-link-stagger').forEach(el => {
        if(el.classList.contains('in-view'))return;
        if(desktopMotion.matches && desktopIO)desktopIO.observe(el);
        else if (io) io.observe(el);
        else el.classList.add('in-view');
      });
    }

    document.addEventListener('focusin',event=>{
      if(!scrollRevealAvailable||!(event.target instanceof Element))return;
      let reveal=event.target.closest('#page-flow :is(.reveal-up,.reveal-solid,.gallery-card)');
      while(reveal){
        reveal.classList.add('in-view');io?.unobserve(reveal);desktopIO?.unobserve(reveal);
        reveal=reveal.parentElement?.closest('#page-flow :is(.reveal-up,.reveal-solid,.gallery-card)');
      }
    });
    // Native disclosures remain accessible. Smooth height transitions are
    // progressive enhancement, confined to a row and cancelable on retap.
    const faqToggle=document.getElementById('faq-toggle-all');
    const faqItems=[...document.querySelectorAll('#faq-list details')];
    if(faqToggle&&faqItems.length){
      const faqMotion=new Map();
      const concertFAQ=faqItems.find(item=>item.querySelector('.faq-concert-question'));
      let concertToastTimer=null,concertToastHideTimer=null;
      const concertToast=document.getElementById('concert-toast'),concertToastClose=document.getElementById('concert-toast-close'),concertAnnouncement=document.getElementById('concert-toast-announcement');
      function hideConcertToast(restoreFocus=false){
        if(!concertToast||concertToast.hidden)return;
        clearTimeout(concertToastTimer);clearTimeout(concertToastHideTimer);
        if(restoreFocus&&concertToast.contains(document.activeElement))concertFAQ?.querySelector('summary')?.focus({preventScroll:true});
        concertToast.inert=true;concertToast.classList.remove('is-visible');concertToast.classList.add('is-dismissing');
        if(concertAnnouncement)concertAnnouncement.textContent='';
        concertToastHideTimer=setTimeout(()=>{concertToast.hidden=true;concertToast.classList.remove('is-dismissing');},motionAllowed()?220:0);
      }
      function scheduleConcertDismiss(){
        clearTimeout(concertToastTimer);
        if(!concertToast||concertToast.hidden||concertToast.contains(document.activeElement))return;
        concertToastTimer=setTimeout(()=>hideConcertToast(),matchMedia('(max-width:600px), (max-height:500px) and (any-pointer:coarse)').matches?5000:7000);
      }
      function showConcertToast(){
        if(typeof window.yuiSileoConcert==='function'&&window.yuiSileoConcert())return;
        if(!concertToast)return;
        clearTimeout(concertToastHideTimer);concertToast.hidden=false;concertToast.inert=false;concertToast.classList.remove('is-dismissing');concertToast.classList.add('is-visible');
        if(concertAnnouncement)concertAnnouncement.textContent='Concert portfolio available. View live photography.';
        scheduleConcertDismiss();
      }
      concertToastClose?.addEventListener('click',()=>hideConcertToast(true));
      concertToast?.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')clearTimeout(concertToastTimer);});
      concertToast?.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse')scheduleConcertDismiss();});
      concertToast?.addEventListener('focusin',()=>clearTimeout(concertToastTimer));
      concertToast?.addEventListener('focusout',()=>setTimeout(scheduleConcertDismiss,0));
      concertToast?.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();hideConcertToast(true);}});
      window.addEventListener('pageshow',event=>{if(event.persisted)hideConcertToast();});
      // The repeating cue runs only while the concert question is on screen.
      if(concertFAQ){
        if('IntersectionObserver' in window){
          const concertCueObserver=new IntersectionObserver(entries=>{
            for(const entry of entries)entry.target.classList.toggle('faq-concert-visible',entry.isIntersecting);
          },{threshold:.1});
          concertCueObserver.observe(concertFAQ);
          // A separate central-viewport observer lets the visitor see the
          // whole row lift rather than firing as its first pixels enter.
          const concertSummary=concertFAQ.querySelector('summary');
          if(concertSummary){
            const concertLiftObserver=new IntersectionObserver(entries=>{
              for(const entry of entries){
                if(entry.isIntersecting&&entry.intersectionRatio>=.65)concertFAQ.classList.add('faq-concert-lift-active');
                else if(!entry.isIntersecting||entry.intersectionRatio<.15)concertFAQ.classList.remove('faq-concert-lift-active');
              }
            },{threshold:[0,.15,.65],rootMargin:'-20% 0px -20% 0px'});
            concertLiftObserver.observe(concertFAQ);
          }

        }else concertFAQ.classList.add('faq-concert-visible');
      }
      const targetOpen=item=>faqMotion.get(item)?.open??item.open;
      const syncFAQ=()=>{faqToggle.textContent=faqItems.every(targetOpen)?'Collapse all':'Expand all';};
      function settleFAQ(item,open){
        const old=faqMotion.get(item);
        if(old){faqMotion.delete(item);old.animation.cancel();}
        item.open=open;
        item.classList.remove('faq-animating');
        delete item.dataset.faqTarget;
        syncFAQ();
      }
      function setFAQ(item,open){
        if(targetOpen(item)===open)return;
        if(!open&&item===concertFAQ){window.yuiDismissSileoConcert?.();hideConcertToast();}
        if(!motionAllowed()||typeof item.animate!=='function'){settleFAQ(item,open);return;}
        // Read current animated height before canceling, then measure target
        // natural height. There is no manual animation-frame loop.
        const start=item.getBoundingClientRect().height;
        const old=faqMotion.get(item);
        if(old){faqMotion.delete(item);old.animation.cancel();}
        item.open=true;
        item.classList.add('faq-animating');
        item.dataset.faqTarget=open?'open':'closed';
        const style=getComputedStyle(item);
        const border=(parseFloat(style.borderTopWidth)||0)+(parseFloat(style.borderBottomWidth)||0);
        const summary=item.querySelector('summary');
        const end=open?item.scrollHeight+border:summary.getBoundingClientRect().height+border;
        if(Math.abs(end-start)<1){settleFAQ(item,open);return;}
        const animation=item.animate([{height:start+'px'},{height:end+'px'}],{
          duration:Math.round(Math.min(360,Math.max(210,Math.abs(end-start)*2.4))),
          easing:'cubic-bezier(.22,.75,.25,1)',fill:'both'
        });
        faqMotion.set(item,{open,animation});
        animation.onfinish=()=>{
          if(faqMotion.get(item)?.animation!==animation)return;
          // Set the semantic state before removing the final height effect.
          item.open=open;faqMotion.delete(item);animation.cancel();
          item.classList.remove('faq-animating');delete item.dataset.faqTarget;syncFAQ();
        };
        syncFAQ();
      }
      faqToggle.hidden=false;
      faqToggle.addEventListener('click',()=>{
        const open=!faqItems.every(targetOpen);
        faqItems.forEach(item=>setFAQ(item,open));
        syncFAQ();
      });
      faqItems.forEach(item=>{
        const summary=item.querySelector('summary');
        summary.addEventListener('click',event=>{
          event.preventDefault();
          const open=!targetOpen(item);
          setFAQ(item,open);
          if(open&&item===concertFAQ){
            showConcertToast();
            if(event.isTrusted)window.yuiPlayToastSound?.();
          }
        });
        item.addEventListener('toggle',syncFAQ);
      });
      const settleActiveFAQ=()=>{for(const [item,record] of [...faqMotion])settleFAQ(item,record.open);};
      systemReduce.addEventListener?.('change',settleActiveFAQ);
      window.addEventListener('resize',settleActiveFAQ,{passive:true});
      syncFAQ();
    }

    function applyAccent() {
      const cur = getCur();
      if(/^#[0-9a-f]{6}$/i.test(cur.accent||''))safeWriteStorage('yuihhh_auto_accent_v1',cur.accent);
      const hex = state.accentOverride === 'AUTO' ? cur.accent : state.accentOverride;
      const rgb = hexToRGB(hex);
      document.documentElement.style.setProperty('--accent', hex);
      document.documentElement.style.setProperty('--accent-rgb', rgb.join(', '));
      document.documentElement.style.setProperty('--accent-ink', getContrastInk(hex));
      const lum=rgb.map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;});
      document.documentElement.style.setProperty('--terminal-ink',.2126*lum[0]+.7152*lum[1]+.0722*lum[2]>.179?'#000':'#fff');
    }

    function renderMarquee() {
      const track=document.getElementById('marquee-row-1');
      const signature=state.shoots.map(s=>s.id+':'+s.title).join('|');
      if(track.dataset.signature!==signature){
        track.replaceChildren();track.dataset.signature=signature;
        for(let copy=0;copy<2;copy++){
          const group=document.createElement('div');group.className='marquee-copy';
          if(copy)group.setAttribute('aria-hidden','true');
          state.shoots.forEach(s=>{
            const label=document.createElement('span');label.className='marquee-character';label.textContent=s.title;
            const sep=document.createElement('span');sep.className='marquee-separator';sep.textContent='✦';sep.style.color=s.accent;
            group.append(label,sep);
          });track.append(group);
        }
      }
      updateMarqueeMotion();
    }
    function updateMarqueeMotion(){
      const paused=!state.marqueeOn||state.calmMotion;
      document.body.classList.toggle('marquee-paused',paused);
    }

    function renderGallery() {
      const cur = getCur();
      const grid = document.getElementById('gallery-grid');
      if (!grid) return;
      const filtered = state.filter === 'ALL'
        ? cur.frames
        : cur.frames.filter(f => f.cat === state.filter);

      const signature=JSON.stringify([cur.id,state.filter,filtered.map(f=>[f.label,f.cat,f.exif,f.span,f.photoPos,state.customGallery[cur.id+'_'+cur.frames.indexOf(f)]||f.photo])]);
      if(grid.dataset.photoSignature===signature)return;grid.dataset.photoSignature=signature;grid.innerHTML='';
      if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = 'md:col-span-12 py-12 text-center mono-ui opacity-72 border border-dashed border-[var(--ink-faint)] rounded-[18px]';
        empty.textContent = 'NO FRAMES AVAILABLE.';
        grid.appendChild(empty);
        return;
      }

      filtered.forEach(f => {
        const originalIdx = cur.frames.indexOf(f);
        const key = `${cur.id}_${originalIdx}`;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `gallery-card group relative overflow-hidden rounded-[18px] bg-[#131512] text-left cursor-pointer ${f.span || 'md:col-span-6 aspect-[4/5]'}`;
        card.setAttribute('data-cursor-icon', '↗');
        card.setAttribute('data-cursor-label', 'OPEN FRAME');
        card.style.setProperty('--gallery-delay',`${(originalIdx % 3) * 65}ms`);

        const canvas = document.createElement('canvas');
        canvas.className = 'g-item-canvas g-media absolute inset-0 w-full h-full block';
        canvas.dataset.variant = String(originalIdx);
        card.appendChild(canvas);

        const photoSrc = state.customGallery[key] || f.photo || '';
        if (photoSrc) {
          const img = document.createElement('img');
          img.alt = f.label;
          img.className = 'g-media absolute inset-0 w-full h-full object-cover';
          card.style.setProperty('--photo-ratio',f.span==='photo-portrait'?'0.6667':'1.5037');
          card.appendChild(img);
          applyPhotoWithFallback(img, canvas, photoSrc, { pos: f.photoPos || cur.photoPos || '50% 26%' });
        }

        const scrim = document.createElement('div');
        scrim.className = 'scrim-card absolute inset-0 pointer-events-none';
        card.appendChild(scrim);

        const meta = document.createElement('div');
        meta.className = 'absolute inset-x-0 bottom-0 p-5 flex items-end justify-between text-[#f2f3ee] z-10';
        meta.innerHTML = `
          <div>
            <p class="mono-ui text-white/75">${escapeHtml([f.cat,f.exif].filter(Boolean).join(' · '))}</p>
            <h4 class="display-font text-xl font-medium mt-0.5">${escapeHtml(f.label)}</h4>
          </div>
          <span class="mono-ui px-2.5 py-1 rounded-full bg-white/14 backdrop-blur-sm group-hover:bg-white group-hover:text-black transition-colors whitespace-nowrap">↗</span>
        `;
        card.appendChild(meta);
        card.addEventListener('click', () => openLightbox(originalIdx));
        grid.appendChild(card);
        if (io) io.observe(card);
        else card.classList.add('in-view');
      });
    }

    function renderLab() {
      const cur = getCur();
      const propsGrid = document.getElementById('props-grid');
      if (propsGrid) {
        propsGrid.innerHTML = '';
        cur.props.forEach((p, idx) => {
          const div = document.createElement('div');
          div.className = 'reveal-solid in-view rounded-[18px] bg-[var(--bg-surface)] border border-[var(--ink-faint)] shadow-tint p-5 space-y-2';
          div.style.transitionDelay = `${idx * 65}ms`;
          div.innerHTML = `<p class="mono-ui opacity-60">PROP 0${idx + 1}</p><h4 class="display-font text-xl font-medium">${escapeHtml(p.name)}</h4><p class="mono-ui opacity-78">${escapeHtml(p.note)}</p>`;
          propsGrid.appendChild(div);
        });
      }

      const palGrid = document.getElementById('palette-grid');
      if (palGrid) {
        palGrid.innerHTML = '';
        cur.palette.forEach((sw, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'reveal-solid in-view text-left rounded-[18px] bg-[var(--bg-surface)] border border-[var(--ink-faint)] shadow-tint overflow-hidden cursor-pointer hover:border-[var(--ink)] transition-colors';
          btn.style.transitionDelay = `${idx * 65}ms`;
          btn.innerHTML = `
            <div class="h-28 w-full" style="background:${sw.hex}"></div>
            <div class="p-4 flex items-center justify-between mono-ui">
              <span>${sw.name}</span>
              <span class="opacity-72 tabular-nums">${sw.hex}</span>
            </div>
          `;
          btn.addEventListener('click', () => copyTextSafe(sw.hex, `COPIED ${sw.hex}`));
          palGrid.appendChild(btn);
        });
      }
      renderRigNodes();
    }

    function renderRigNodes() {
      const stage = document.getElementById('lighting-stage');
      const svg = document.getElementById('lighting-svg');
      const readout = document.getElementById('lighting-readout');
      if (!stage || !svg || !readout) return;

      stage.querySelectorAll('.rig-node').forEach(n => n.remove());
      svg.innerHTML = '';
      readout.innerHTML = '';

      state.rigNodes.forEach(node => {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', String(node.x * 100));
        line.setAttribute('y1', String(node.y * 100));
        line.setAttribute('x2', '50');
        line.setAttribute('y2', '50');
        line.setAttribute('stroke', node.color);
        line.setAttribute('stroke-opacity', '0.5');
        line.setAttribute('stroke-width', '0.45');
        line.setAttribute('stroke-dasharray', node.id === 'HAZE' ? '2 2' : '');
        svg.appendChild(line);

        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'rig-node mono-ui px-2.5 py-1 rounded-full font-semibold';
        el.style.left = `${node.x * 100}%`;
        el.style.top = `${node.y * 100}%`;
        el.style.background = node.color;
        el.style.color = '#121410';
        el.textContent = node.label;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          el.setPointerCapture(e.pointerId);
          const onMove = (ev) => {
            const rect = stage.getBoundingClientRect();
            node.x = Math.max(0.08, Math.min(0.92, (ev.clientX - rect.left) / rect.width));
            node.y = Math.max(0.14, Math.min(0.90, (ev.clientY - rect.top) / rect.height));
            el.style.left = `${node.x * 100}%`;
            el.style.top = `${node.y * 100}%`;
            line.setAttribute('x1', String(node.x * 100));
            line.setAttribute('y1', String(node.y * 100));
            updateRigReadout();
          };
          const onUp = () => {
            el.removeEventListener('pointermove', onMove);
            el.removeEventListener('pointerup', onUp);
          };
          el.addEventListener('pointermove', onMove);
          el.addEventListener('pointerup', onUp);
        });
        stage.appendChild(el);
      });
      updateRigReadout();
    }

    function updateRigReadout() {
      const readout = document.getElementById('lighting-readout');
      if (!readout) return;
      readout.innerHTML = state.rigNodes.slice(0, 4).map(n => {
        const deg = Math.round(((Math.atan2(n.y - 0.5, n.x - 0.5) * 180) / Math.PI + 360) % 360);
        return `<div class="rounded-[10px] border border-[var(--ink-faint)] px-2.5 py-2 flex items-center justify-between"><span class="opacity-72">${n.label}</span><span class="font-semibold tabular-nums">${deg}°</span></div>`;
      }).join('');
    }

    function renderTestimonial() {
      const cur = getCur();
      const list = cur.testimonials && cur.testimonials.length
        ? cur.testimonials
        : [{ name: 'STUDIO COLLAB', role: 'CLIENT', quote: '"CINEMATIC LIGHTING & EFFORTLESS DIRECTION."' }];
      const t = list[state.tIdx % list.length];
      document.getElementById('t-name').textContent = t.name;
      document.getElementById('t-role').textContent = t.role;
      applyScrollScrubWords(document.getElementById('t-quote'), t.quote, { hangQuote: true });

      const dots = document.getElementById('testimonial-dots');
      dots.innerHTML = '';
      list.forEach((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `choice-btn px-3 py-1 rounded-full cursor-pointer tabular-nums ${i === (state.tIdx % list.length) ? 'active' : ''}`;
        b.textContent = `0${i + 1}`;
        b.addEventListener('click', () => { state.tIdx = i; renderTestimonial(); updateScrubTexts(); });
        dots.appendChild(b);
      });

      const pImg = document.getElementById('t-portrait-img');
      const pCanvas = document.getElementById('t-portrait-canvas');
      applyPhotoWithFallback(pImg, pCanvas, state.customPortrait[cur.id] || cur.photo || '', { pos: cur.photoPos || '50% 24%' });
    }

    function renderMenuList() {
      const list = document.getElementById('menu-shoot-list');
      if (!list) return;
      list.replaceChildren();
      state.shoots.forEach((s, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shoot-menu-row';
        btn.style.setProperty('--row-delay', Math.min(i*45, 270)+'ms');
        if(i===state.idx)btn.setAttribute('aria-current','true');
        btn.innerHTML = `<span class="shoot-menu-thumb" aria-hidden="true"><span>${String(i+1).padStart(2,'0')}</span></span><span class="shoot-menu-copy"><span class="shoot-menu-title">${escapeHtml(s.title)}</span><span class="shoot-menu-category">${escapeHtml(s.subtitle)}</span></span><span class="shoot-menu-action" aria-hidden="true">${i===state.idx?'<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 10 3 3 7-7"/></svg>':'<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 5 5 5-5 5"/></svg>'}</span>`;
        if(s.photo){const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';img.style.objectPosition=s.photoPos||'center';img.addEventListener('error',()=>img.remove(),{once:true});img.src=s.photo;btn.querySelector('.shoot-menu-thumb').appendChild(img);}
        btn.addEventListener('click', (e) => {
          const inStage=stageCard.classList.contains('is-expanded');
          closeMenu();
          transitionToShoot(i, e.clientX, e.clientY);
          if(!inStage){dockNavigationUntil=performance.now()+1600;dockManualOpen=true;setDockCollapsed(false);const hero=document.getElementById('hero-stage-shell');primeDesktopSection(hero);hero.scrollIntoView({behavior:'instant',block:'start'});}
        });
        list.appendChild(btn);
      });
      const countEl = document.getElementById('menu-count');
      if (countEl) countEl.textContent = `${state.shoots.length} ${state.shoots.length===1?'collection':'collections'}`;
    }

    function setBaSlider(pct) {
      state.baPercent = Math.max(0, Math.min(100, pct));
      const clip = document.getElementById('ba-raw-clip');
      const div = document.getElementById('ba-divider');
      if (clip) clip.style.clipPath = `inset(0 ${100 - state.baPercent}% 0 0)`;
      if (div) div.style.left = `${state.baPercent}%`;
    }

    let lastRenderedCollectionIndex=null,collectionMotion=null;
    function renderAll() {
      const previousCollectionIndex=lastRenderedCollectionIndex;
      const cur = getCur();
      lastRenderedCollectionIndex=state.idx;
      const prev = getPrev();
      const next = getNext();
      applyAccent();
      syncHandleUI();

      const totalStr = String(state.shoots.length).padStart(2, '0');
      const idxStr = String(state.idx + 1).padStart(2, '0');
      const counterEl = document.getElementById('hero-counter');
      counterEl.textContent = `${state.idx+1} of ${state.shoots.length}`;
      triggerPopIn(counterEl);

      prepareFocusText(document.getElementById('hero-title'), cur.title);
      syncHeroJapanese(cur.title);
      document.getElementById('hero-subtitle').textContent = cur.subtitle.toUpperCase()+(cur.series&&cur.series.toUpperCase()!==cur.subtitle.toUpperCase()?' · '+cur.series:'');
      document.getElementById('hero-series').textContent = cur.series;
      document.getElementById('hero-year').textContent = cur.year;
      document.getElementById('hero-role').textContent = cur.role;
      document.getElementById('hero-location').textContent = cur.location;

      // The editorial hero is an optical sculpture; photographs appear in the stage and gallery.

      document.getElementById('stage-counter').textContent = idxStr+' / '+totalStr;
      document.getElementById('stage-category').textContent = cur.subtitle+(cur.series&&cur.series.toUpperCase()!==cur.subtitle.toUpperCase()?' · '+cur.series:'');
      document.getElementById('bc-prev').textContent = prev.title;
      document.getElementById('bc-active').textContent = cur.title;
      document.getElementById('bc-next').textContent = next.title;
      if(previousCollectionIndex!==null&&previousCollectionIndex!==state.idx&&!state.calmMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const stack=document.getElementById('bc-title-stack');
        collectionMotion?.cancel();
        const size=state.shoots.length;
        const direction=((state.idx-previousCollectionIndex+size)%size)<=size/2?1:-1;
        if(stack?.animate)collectionMotion=stack.animate([{transform:'translateY('+direction*8+'px)',opacity:.68},{transform:'translateY(0)',opacity:1}],{duration:430,easing:'cubic-bezier(.22,.75,.25,1)'});
      }
      document.getElementById('bc-tacet-svg').style.color = cur.accent;
      const bcImg = document.getElementById('bc-img');
      const bcCanvas = document.getElementById('bc-canvas');
      applyPhotoWithFallback(bcImg, bcCanvas, state.customBC[cur.id] || cur.photo || '', { pos: cur.photoPos || '50% 26%' });

      const pickerEl = document.getElementById('dock-picker');
      if (pickerEl) pickerEl.setAttribute('aria-label', `Shoot Archive (${cur.title})`);
      const avatarRing = document.getElementById('dock-avatar-ring');
      if (avatarRing) {
        avatarRing.style.background = `radial-gradient(circle at 30% 25%, ${cur.accent}, #161816 78%)`;
      }
      const tooltipCount = document.getElementById('dock-tooltip-count');
      if (tooltipCount) tooltipCount.textContent = 'PAGES';

      applyScrollScrubWords(document.getElementById('context-lore'), cur.lore);
      document.getElementById('exif-iso').textContent = cur.iso||'—';
      document.getElementById('exif-shutter').textContent = cur.shutter||'—';
      document.getElementById('exif-aperture').textContent = cur.aperture||'—';


      const baFinalImg = document.getElementById('ba-final-img');
      const baFinalCanvas = document.getElementById('ba-final-canvas');
      applyPhotoWithFallback(baFinalImg, baFinalCanvas, state.customFinal[cur.id] || cur.photo || '', { pos: cur.photoPos || '50% 26%' });

      const baRawImg = document.getElementById('ba-raw-img');
      const baRawCanvas = document.getElementById('ba-raw-canvas');
      const customRawSrc = state.customRaw[cur.id];
      applyPhotoWithFallback(baRawImg, baRawCanvas, customRawSrc || cur.photo || '', {
        pos: cur.photoPos || '50% 26%',
        simulatedRaw: !customRawSrc && !!cur.photo
      });

      const nextIdx = (state.idx + 1) % state.shoots.length;
      document.getElementById('next-shoot-kicker').textContent = 'Next shoot';
      document.getElementById('next-shoot-title').textContent = next.title;
      document.getElementById('next-shoot-sub').textContent = next.subtitle.toUpperCase();
      const nextCard = document.getElementById('next-shoot-card');
      const nextImage=document.getElementById('next-shoot-img');
      if(smallPhotoMode()){nextImage.alt=next.photo?'Preview of '+next.title:'';stablePhoto(nextImage,null,next.photo?[next.photo]:[]);}
      else{if(next.photo && nextImage.getAttribute('src')!==next.photo){nextImage.src=next.photo;nextImage.alt='Preview of '+next.title;}
      if(!next.photo){nextImage.removeAttribute('src');nextImage.alt='';}
      const setNextRatio=()=>{if(nextImage.naturalWidth&&nextImage.naturalHeight)nextImage.parentElement.style.setProperty('--photo-ratio',nextImage.naturalWidth/nextImage.naturalHeight);};nextImage.onload=setNextRatio;if(nextImage.complete)setNextRatio();}
      document.getElementById('next-card-index').textContent=String(nextIdx+1).padStart(2,'0');
      nextCard.style.setProperty('--next-accent',next.accent);
      nextCard.setAttribute('aria-label','View next shoot: '+next.title);

      renderMarquee();
      renderGallery();
      /* Demo-only lab and testimonials are not rendered. */
      renderMenuList();
      observeAllReveals();
      syncFocusText();
      updateScrubTexts();
      refreshEdgeText();
      syncFlipCounterUI();
      updateDock(window.scrollY || 0, true);
    }

    let transitionTarget=null,queuedShoot=null;
    function transitionToShoot(targetIdx, cx, cy) {
      const normalized = ((targetIdx % state.shoots.length) + state.shoots.length) % state.shoots.length;
      if(state.transitioning){queuedShoot={index:normalized,cx,cy};return;}
      if(normalized===state.idx)return;
      if(smallPhotoMode()){state.idx=normalized;state.tIdx=0;renderAll();return;}
      if(state.calmMotion){state.idx=normalized;state.tIdx=0;renderAll();return;}
      state.transitioning=true;transitionTarget=normalized;
      const curtain = document.getElementById('curtain-transition');
      curtain.style.setProperty('--cx', `${cx || window.innerWidth * 0.5}px`);
      curtain.style.setProperty('--cy', `${cy || window.innerHeight * 0.5}px`);
      curtain.style.background = state.shoots[normalized].bgDark || '#0d0f0c';
      curtain.classList.add('expanding');

      setTimeout(() => {
        state.idx = normalized;
        state.tIdx = 0;
        renderAll();
        curtain.classList.remove('expanding');
        setTimeout(()=>{
          state.transitioning=false;transitionTarget=null;const latest=queuedShoot;queuedShoot=null;
          if(latest&&latest.index!==state.idx)transitionToShoot(latest.index,latest.cx,latest.cy);
        },430);
      }, 340);
    }

    /* =========================================================================
       LIVE ANIMATION LOOP
       ========================================================================= */
    let cursorFrame=0, cursorLabel='', cursorIcon='', cursorActive=false;
    function tick() {
      cursorFrame=0;
      const el=document.getElementById('custom-cursor');
      if(!el || !state.cursorOn || !el.classList.contains('is-visible') || document.hidden)return;
      state.cursor.x=state.cursor.tx;state.cursor.y=state.cursor.ty;
      el.style.transform=window.yuiCursorPosition(state.cursor.x,state.cursor.y,el);
    }

    /* =========================================================================
       MICRO-INTERACTIONS: MAGNETIC, 3D TILT, SPOTLIGHT & CURSOR
       ========================================================================= */
    const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (hasFinePointer) {
      document.addEventListener('pointermove', (e) => {
        if(e.pointerType==='touch')return;
        const curEl=document.getElementById('custom-cursor');
        if(!curEl || !state.cursorOn)return;
        if(!curEl.classList.contains('is-visible')){
          state.cursor.x=e.clientX;state.cursor.y=e.clientY;curEl.classList.add('is-visible');
        }
        state.cursor.tx=e.clientX;state.cursor.ty=e.clientY;
        // Update the position in the same pointer event, not an additional animation frame.
        state.cursor.x=e.clientX;state.cursor.y=e.clientY;
        curEl.style.transform=window.yuiCursorPosition(e.clientX,e.clientY,curEl);
        const {target,label,icon}=window.yuiCursorCue(e.target);
        if(document.getElementById('cursor-pill').textContent!==label){document.getElementById('cursor-pill').textContent=label;cursorLabel=label;}
        if(document.getElementById('cursor-circle').textContent!==icon){document.getElementById('cursor-circle').textContent=icon;cursorIcon=icon;}
        if(cursorActive!==!!target){curEl.classList.toggle('is-active-target',!!target);cursorActive=!!target;}

      },{passive:true});

      document.addEventListener('mouseleave', () => {
        const curEl = document.getElementById('custom-cursor');
        if (curEl) curEl.classList.remove('is-visible');
      });

      document.querySelectorAll('[data-magnetic]').forEach(el => {
        el.addEventListener('pointermove', (e) => {
          if (state.calmMotion) return;
          const r = el.getBoundingClientRect();
          el.classList.add('is-magnet');
          el.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * 0.20).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.20).toFixed(1)}px, 0)`;
        });
        el.addEventListener('pointerleave', () => {
          el.classList.remove('is-magnet');
          el.style.transform = '';
        });
      });

      document.querySelectorAll('[data-tilt]').forEach(el => {
        el.addEventListener('pointermove', (e) => {
          if (state.calmMotion) return;
          const r = el.getBoundingClientRect();
          if(e.pointerType==='touch')return;
          const range=el.dataset.tilt==='soft'?5:9;
          const rx = ((e.clientY - r.top) / r.height - 0.5) * -range;
          const ry = ((e.clientX - r.left) / r.width - 0.5) * range;
          el.classList.add('is-tilting');
          el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        });
        el.addEventListener('pointerleave', () => {
          el.classList.remove('is-tilting');
          el.style.transform = '';
        });
      });
    }

    /* =========================================================================
       SMOKED LIQUID-GLASS COLLAPSING BOTTOM NAVIGATION
       Scroll-aware collapse into bottom-left orb with icon swap, shimmer sweep,
       scroll-progress rim ring, tooltip text swap & 3D pointer tilt
       ========================================================================= */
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
      // A restrained intensity-only glint; never travel across the glass.
      dockShimmerAnimation = dockShimmer.animate([
        {opacity:.12},{opacity:.28,offset:.5},{opacity:.12}
      ],{duration:900,easing:'ease-in-out'});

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
      const under=document.elementsFromPoint(x,y).find(el=>!dockEl.contains(el)&&!el.closest('#custom-cursor,#toast,#preloader,#book-backdrop,#book-drawer'));
      const onDarkSurface=under?.closest('#hero-stage-shell,#bc-card,#client-terminal,#next-shoot-card,.gallery-card,.client-photo-card');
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
      if(window.yuiDockSwitching||document.documentElement.classList.contains('book-open')){dockScrollAnchor=rawY||0;return;}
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
      const selectedKey = 'cosplay';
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


    function refreshEdgeText() {
      if(refreshEdgeText.frame)return;
      refreshEdgeText.frame=requestAnimationFrame(()=>{
        refreshEdgeText.frame=0;
        const h=window.innerHeight||800;
        const top=document.getElementById('site-header').getBoundingClientRect().bottom;
        const edge=Math.min(120,h*.17);
        const updates=[];
        document.querySelectorAll('.lens-text:not(.char-reveal)').forEach(el=>{
          const r=el.getBoundingClientRect();
          const t=Math.max(0,Math.min(1,Math.min(r.bottom-top,h-r.top)/edge));
          if(desktopMotion.matches && (r.bottom<top-50 || r.top>h+50))return;
          const defocus=state.calmMotion||!state.scrubOn||el.matches(':focus-within')?0:(1-t)**2;
          const value=defocus.toFixed(2);
          if(el.dataset.edgeLevel!==value)updates.push([el,value]);
        });
        updates.forEach(([el,value])=>{
          el.dataset.edgeLevel=value;
          el.style.setProperty('--edge-level',value);
          el.classList.toggle('edge-defocusing',Number(value)>0);
        });
      });
    }
    window.addEventListener('resize',refreshEdgeText,{passive:true});
    document.addEventListener('focusin',refreshEdgeText);
    document.addEventListener('focusout',refreshEdgeText);
    refreshEdgeText();
    let scrollFrame=0;
    window.addEventListener('scroll', () => {
      refreshEdgeText();
      if(scrollFrame)return;
      scrollFrame=requestAnimationFrame(()=>{
        scrollFrame=0;
        updateScrubTexts();
        updateDock(window.scrollY || 0, false);
      });
    }, { passive:true });

    window.addEventListener('resize', () => {
      updateDock(window.scrollY || 0, true);
    }, { passive: true });

    /* =========================================================================
       INTERACTIONS: HERO, BLACK STAGE DRAG, RAW/FINAL SLIDER, FILTERS, LAB
       ========================================================================= */
    function primeDesktopSection(el){
      if(!desktopMotion.matches || !el)return;
      const selector='.reveal-up,.reveal-solid,.gallery-card,.reveal-split,.footer-link-stagger';
      const targets=new Set(el.querySelectorAll(selector));
      if(el.matches(selector))targets.add(el);
      // Prime intervening visible layouts too; fast desktop jumps must not scroll through blank panels.
      const dest=el.getBoundingClientRect();
      const low=Math.min(0,dest.top)-240,high=Math.max(innerHeight,dest.top+innerHeight)+240;
      document.querySelectorAll(selector).forEach(target=>{
        if(target.classList.contains('in-view'))return;
        const r=target.getBoundingClientRect();
        if(r.width && r.height && r.bottom>=low && r.top<=high)targets.add(target);
      });
      targets.forEach(target=>{target.classList.add('in-view');desktopIO?.unobserve(target);});
    }
    document.querySelectorAll('[data-scroll]').forEach(btn => {
      btn.addEventListener('click', () => {
        const el = document.querySelector(btn.dataset.scroll);
        if (el) {primeDesktopSection(el);el.scrollIntoView({ behavior: state.calmMotion ? 'auto' : 'smooth' });}
      });
    });

    
    window.addEventListener('hashchange',()=>updateDock(window.scrollY,true));
    // Manual scroll supersedes any temporary protection during a button-driven jump.
    ['wheel','touchstart'].forEach(name=>window.addEventListener(name,e=>{if(dockEl?.contains(e.target)||menuEl?.contains(e.target))return;dockManualOpen=false;if(performance.now()<dockNavigationUntil)window.scrollTo({top:window.scrollY,behavior:'instant'});dockNavigationUntil=0;},{passive:true}));
    document.getElementById('btn-wordmark').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    const stepHero=(delta,e)=>transitionToShoot((queuedShoot?.index??transitionTarget??state.idx)+delta,e.clientX,e.clientY);
    // Preserve accessible slide navigation without duplicate visible arrow buttons.
    const heroSwipeSurface=document.getElementById('hero-stage-frame');
    let heroSwipe=null;
    const heroStepKey=e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      if(state.shoots.length<2)return;
      e.preventDefault();stepHero(e.key==='ArrowLeft'?-1:1,e);
    };
    heroSwipeSurface.addEventListener('keydown',heroStepKey);
    heroSwipeSurface.addEventListener('touchstart',e=>{
      if(e.touches.length!==1){heroSwipe=null;return;}
      const t=e.changedTouches[0];heroSwipe={id:t.identifier,x:t.clientX,y:t.clientY};
    },{passive:true});
    heroSwipeSurface.addEventListener('touchcancel',()=>{heroSwipe=null;},{passive:true});
    heroSwipeSurface.addEventListener('touchend',e=>{
      const start=heroSwipe;heroSwipe=null;if(!start||state.shoots.length<2)return;
      const t=[...e.changedTouches].find(t=>t.identifier===start.id);if(!t)return;
      const dx=t.clientX-start.x,dy=t.clientY-start.y;
      if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.35)
        stepHero(dx<0?1:-1,t);
    },{passive:true});

    function bindSingleUpload(inputId, handler) {
      const inp = document.getElementById(inputId);
      if (!inp) return;
      inp.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => { handler(reader.result); renderAll(); showToast('PHOTO UPDATED'); };
        reader.readAsDataURL(file);
        inp.value = '';
      });
    }
    bindSingleUpload('hero-upload-input', (url) => { state.customHero[getCur().id] = url; });
    bindSingleUpload('bc-upload-input', (url) => { state.customBC[getCur().id] = url; });
    bindSingleUpload('ba-raw-upload', (url) => { state.customRaw[getCur().id] = url; });
    bindSingleUpload('ba-final-upload', (url) => { state.customFinal[getCur().id] = url; });
    bindSingleUpload('t-portrait-upload', (url) => { state.customPortrait[getCur().id] = url; });

    document.getElementById('gallery-multi-upload').addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const cur = getCur();
      files.forEach(file => {
        const r = new FileReader();
        r.onload = () => {
          const newIdx = cur.frames.length;
          cur.frames.push({ cat: 'BTS', label: file.name.replace(/\.[^.]+$/, ''), exif: 'LOCAL PHOTO', span: 'md:col-span-6 aspect-[16/10]' });
          state.customGallery[`${cur.id}_${newIdx}`] = r.result;
          renderGallery();
        };
        r.readAsDataURL(file);
      });
      e.target.value = '';
      showToast(`ADDED ${files.length} PHOTO${files.length > 1 ? 'S' : ''}`);
    });

    const dragZone = document.getElementById('bc-drag-zone');
    const titleStack = document.getElementById('bc-title-stack');
    let stageMotion = null;
    let stageGesture = null;
    let suppressStageClick = false;
    const stageReducedMotion = () => state.calmMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stagePull = delta => 64 * Math.tanh(delta / 110);
    dragZone.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || stageGesture || state.transitioning) return;
      if (e.target.closest('button:not(#bc-prev):not(#bc-active):not(#bc-next)')) return;
      // Leave the surrounding card padding, header and footer available for normal scrolling.
      if (e.pointerType !== 'mouse' && !e.target.closest('.stage-copy, .stage-photo')) return;
      suppressStageClick = false;
      stageGesture = { id:e.pointerId, x:e.clientX, y:e.clientY, delta:0, started:performance.now(), dragging:false, horizontal:false };
      if (stageMotion) stageMotion.cancel();
    });
    dragZone.addEventListener('pointermove', e => {
      const g = stageGesture;
      if (!g || g.id !== e.pointerId || g.horizontal) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.dragging) {
        if (Math.max(Math.abs(dx),Math.abs(dy)) < 8) return;
        if (Math.abs(dx) > Math.abs(dy)) { g.horizontal = true; return; }
        g.dragging = true;
        dragZone.setPointerCapture(e.pointerId);
        dragZone.classList.add('stage-is-dragging');
      }
      g.delta = dy;
      if (!stageReducedMotion()) titleStack.style.transform = 'translate3d(0,' + stagePull(dy).toFixed(1) + 'px,0)';
    });
    function finishStageGesture(e, cancelled = false) {
      const g = stageGesture;
      if (!g || g.id !== e.pointerId) return;
      stageGesture = null;
      dragZone.classList.remove('stage-is-dragging');
      const delta = g.dragging ? (cancelled ? g.delta : e.clientY - g.y) : 0;
      const pull = stagePull(delta);
      titleStack.style.transform = '';
      if (dragZone.hasPointerCapture(e.pointerId)) dragZone.releasePointerCapture(e.pointerId);
      if (g.dragging) suppressStageClick = true;
      const duration = Math.max(1, performance.now() - g.started);
      const flick = Math.abs(delta) >= 26 && Math.abs(delta) / duration > .48;
      if (!cancelled && g.dragging && (Math.abs(delta) >= 52 || flick)) {
        animateStageStep(delta < 0 ? 1 : -1);
      } else if (g.dragging && !stageReducedMotion() && titleStack.animate) {
        stageMotion = titleStack.animate([{transform:'translateY(' + pull + 'px)'},{transform:'translateY(0)'}],{duration:340,easing:'cubic-bezier(.22,1.15,.36,1)'});
      }
    }
    dragZone.addEventListener('pointerup', e => finishStageGesture(e));
    dragZone.addEventListener('pointercancel', e => finishStageGesture(e,true));
    dragZone.addEventListener('lostpointercapture', e => { if(e.target === dragZone) finishStageGesture(e,true); });
    dragZone.addEventListener('pointerleave', e => {
      if (stageGesture && !stageGesture.dragging && e.pointerType === 'mouse') finishStageGesture(e,true);
    });
    dragZone.addEventListener('click', e => {
      if (suppressStageClick && e.detail !== 0) {
        e.preventDefault(); e.stopImmediatePropagation(); suppressStageClick = false;
      }
    },true);
    function animateStageStep(dir) {
      if(state.transitioning || state.shoots.length < 2)return;
      if(stageMotion)stageMotion.cancel();
      state.idx=(state.idx+(dir>0?1:-1)+state.shoots.length)%state.shoots.length;
      state.tIdx=0;
      titleStack.style.transform='';titleStack.style.opacity='';
      renderAll();

    }
    dragZone.addEventListener('keydown',e=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();animateStageStep(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1);
    });
    document.getElementById('bc-prev').addEventListener('click', () => animateStageStep(-1));
    document.getElementById('bc-next').addEventListener('click', () => animateStageStep(1));
    document.getElementById('bc-active').addEventListener('click', () => {
      setStageExpanded(false,{restoreFocus:false});
      primeDesktopSection(document.getElementById('gallery-section'));
      document.getElementById('gallery-section').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('bc-drag-badge').addEventListener('click', () => animateStageStep(1));

    const stageCard=document.getElementById('bc-card'),stageExpandButton=document.getElementById('btn-expand-bc'),stageExitButton=document.getElementById('bc-exit-fullscreen'),stageBackdrop=document.getElementById('stage-fullscreen-backdrop'),stageSpacer=document.getElementById('stage-fullscreen-spacer'),stageHeader=document.getElementById('bc-stage-header');
    let stageHistoryActive=false,previousScrollRestoration='auto',stageCloseTimer=0,stageClosing=false,stageOpenFrame=0;
    function setStageExpanded(expanded,{restoreFocus=true,historyBack=true}={}){
      const was=stageCard.classList.contains('is-expanded');if(was===expanded&&!stageClosing)return;
      if(expanded){
        if(stageClosing){clearTimeout(stageCloseTimer);stageCloseTimer=0;stageClosing=false;stageCard.classList.remove('stage-closing');stageCard.classList.add('stage-presented');stageBackdrop.classList.add('is-visible');return;}
        stageSpacer.style.height=stageCard.getBoundingClientRect().height+'px';stageSpacer.hidden=false;
        stageCard.classList.add('is-expanded','stage-opening');document.documentElement.classList.add('stage-expanded');stageHeader.hidden=false;stageExitButton.hidden=false;
        stageCard.setAttribute('role','dialog');stageCard.setAttribute('aria-modal','true');stageCard.setAttribute('aria-label','Expanded editorial stage');
        stageCard.scrollTop=0;
        if(!history.state?.frameStageFullscreen){previousScrollRestoration=history.scrollRestoration;history.scrollRestoration='manual';history.pushState({...history.state,frameStageFullscreen:true},'');stageHistoryActive=true;}
        // Establish the mounted, transition-free start state in a rendered frame.
        // Safari can coalesce a synchronous layout read and class change into one paint.
        stageExpandButton.setAttribute('aria-expanded','true');stageExpandButton.textContent='EXIT FULLSCREEN ↙';
        const present=()=>{stageOpenFrame=0;if(stageClosing||!stageCard.classList.contains('is-expanded'))return;
          stageCard.classList.remove('stage-opening');stageCard.classList.add('stage-presented');stageBackdrop.classList.add('is-visible');
          stageExitButton.focus({preventScroll:true});};
        if(stageReducedMotion())present();
        else stageOpenFrame=requestAnimationFrame(()=>{stageOpenFrame=requestAnimationFrame(present);});
      }else{
        if(stageOpenFrame){cancelAnimationFrame(stageOpenFrame);stageOpenFrame=0;}
        stageCard.classList.remove('stage-opening');
        const finish=()=>{
          clearTimeout(stageCloseTimer);stageCloseTimer=0;stageClosing=false;
          stageCard.classList.remove('stage-presented','stage-closing','stage-opening','is-expanded');document.documentElement.classList.remove('stage-expanded');stageBackdrop.classList.remove('is-visible');stageExitButton.hidden=true;stageHeader.hidden=true;stageSpacer.hidden=true;
          stageCard.removeAttribute('role');stageCard.removeAttribute('aria-modal');stageCard.removeAttribute('aria-label');
          stageExpandButton.setAttribute('aria-expanded','false');stageExpandButton.innerHTML='EXPAND FULLSCREEN <span class="yui-accent-arrow" aria-hidden="true">↗</span>';
          if(historyBack&&stageHistoryActive&&history.state?.frameStageFullscreen)history.back();
          if(restoreFocus)stageExpandButton.focus({preventScroll:true});
        };
        if(stageReducedMotion()||!restoreFocus){finish();return;}
        if(stageClosing)return;
        stageClosing=true;stageCard.classList.add('stage-closing');stageCard.classList.remove('stage-presented');stageBackdrop.classList.remove('is-visible');
        stageCloseTimer=setTimeout(finish,500);
      }
    }
    stageExpandButton.addEventListener('click',()=>setStageExpanded(!stageCard.classList.contains('is-expanded')));
    stageExitButton.addEventListener('click',()=>setStageExpanded(false));stageBackdrop.addEventListener('click',()=>setStageExpanded(false));
    window.addEventListener('popstate',()=>{if(stageHistoryActive&&!history.state?.frameStageFullscreen){stageHistoryActive=false;history.scrollRestoration=previousScrollRestoration;setStageExpanded(false,{historyBack:false});}});
    stageCard.addEventListener('keydown',e=>{if(e.key!=='Tab'||!stageCard.classList.contains('is-expanded'))return;const controls=[...stageCard.querySelectorAll('button:not([disabled])')].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');if(!controls.length)return;if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus({preventScroll:true});}else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus({preventScroll:true});}});
    document.getElementById('btn-pin-top').addEventListener('click', () => {
      state.blackFirst = !state.blackFirst;
      document.getElementById('hero-stage-shell').style.order = state.blackFirst ? '3' : '1';
      document.getElementById('marquee-section').style.order = state.blackFirst ? '2' : '2';
      document.getElementById('black-stage-section').style.order = state.blackFirst ? '1' : '3';
      document.getElementById('btn-pin-top').classList.toggle('active', state.blackFirst);
      showToast(state.blackFirst ? 'BLACK STAGE PINNED TOP' : 'HERO PINNED TOP');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => updateDock(0, true), 450);
    });

    const baBox = document.getElementById('ba-slider-box');
    let baDragging = false;
    const updateBaFromEvent = (e) => {
      const r = baBox.getBoundingClientRect();
      setBaSlider(((e.clientX - r.left) / Math.max(1, r.width)) * 100);
    };
    baBox.addEventListener('pointerdown', (e) => { baDragging = true; baBox.setPointerCapture(e.pointerId); updateBaFromEvent(e); });
    baBox.addEventListener('pointermove', (e) => { if (baDragging) updateBaFromEvent(e); });
    baBox.addEventListener('pointerup', () => { baDragging = false; });
    baBox.addEventListener('pointercancel', () => { baDragging = false; });
    baBox.addEventListener('dblclick', () => { setBaSlider(50); showToast('SLIDER RESET 50/50'); });
    document.getElementById('ba-handle-knob').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') setBaSlider(state.baPercent - 5);
      if (e.key === 'ArrowRight') setBaSlider(state.baPercent + 5);
    });

    const editLoreBtn = document.getElementById('btn-inline-edit-lore');
    const loreEl = document.getElementById('context-lore');
    editLoreBtn.addEventListener('click', () => {
      const cur = getCur();
      const labelEl = editLoreBtn.querySelector('.text-swap') || editLoreBtn;
      if (loreEl.contentEditable === 'true') {
        loreEl.contentEditable = 'false';
        loreEl.classList.remove('ring-2', 'ring-[var(--accent)]', 'p-2', 'rounded');
        cur.lore = loreEl.textContent.trim().toUpperCase();
        applyScrollScrubWords(loreEl, cur.lore);
        updateScrubTexts();
        safeWriteStorage(STORAGE_KEY, state.shoots);
        swapTextLabel(labelEl, 'EDIT TEXT');
        showToast('DESCRIPTION SAVED');
      } else {
        loreEl.textContent = cur.lore;
        loreEl.contentEditable = 'true';
        loreEl.classList.add('ring-2', 'ring-[var(--accent)]', 'p-2', 'rounded');
        loreEl.focus();
        swapTextLabel(labelEl, 'SAVE TEXT ✓');
      }
    });

    document.querySelectorAll('#gallery-filters button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#gallery-filters button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.filter = btn.dataset.filter;
        const grid = document.getElementById('gallery-grid');
        const skel = document.getElementById('gallery-skeleton');
        if (grid && skel && !state.calmMotion) {
          grid.classList.add('hidden');
          skel.classList.remove('hidden');
          setTimeout(() => {
            renderGallery();
            skel.classList.add('hidden');
            grid.classList.remove('hidden');
          }, 190);
        } else {
          renderGallery();
        }
      });
    });

    document.querySelectorAll('#lab-tabs button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#lab-tabs button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.labTab = btn.dataset.lab;
        ['LIGHTING', 'PROPS', 'PALETTE'].forEach(k => {
          document.getElementById(`lab-panel-${k}`).classList.toggle('hidden', k !== state.labTab);
        });
      });
    });

    document.getElementById('btn-reset-rig').addEventListener('click', () => {
      state.rigNodes = [
        { id: 'KEY', label: 'KEY', x: 0.24, y: 0.34, color: '#ffe5bd' },
        { id: 'RIM', label: 'RIM', x: 0.78, y: 0.24, color: '#ff7048' },
        { id: 'HAIR', label: 'HAIR', x: 0.50, y: 0.16, color: '#b4e4ff' },
        { id: 'HAZE', label: 'HAZE', x: 0.20, y: 0.72, color: '#9ca3af' },
        { id: 'CAM', label: 'CAM', x: 0.50, y: 0.84, color: '#ffffff' }
      ];
      renderRigNodes();
      showToast('RIG RESET');
    });

    document.getElementById('next-shoot-card').addEventListener('click', (e) => {
      if(state.transitioning)return;
      spawnPeakBurst(e.clientX, e.clientY, getNext().accent);
      transitionToShoot(state.idx + 1, e.clientX, e.clientY);
      setTimeout(()=>document.getElementById('hero-stage-shell').scrollIntoView({behavior:'instant',block:'start'}),state.calmMotion?0:325);
    });

    /* =========================================================================
       MODALS & DRAWERS (MENU, LIGHTBOX, BOOKING, CUSTOMIZE)
       ========================================================================= */
    const menuEl = document.getElementById('menu-overlay');
    let menuOpener=null;
    const openMenu = (event) => {
      if(menuEl.classList.contains('is-open'))return;
      if(event?.currentTarget?.id==='dock-picker'){dockNavigationUntil=performance.now()+500;}
      menuOpener=event?.currentTarget||document.activeElement;
      menuEl.inert=false;
      menuEl.setAttribute('aria-hidden','false');
      menuEl.classList.remove('opacity-0','invisible');
      menuEl.classList.add('is-open');
      document.documentElement.classList.add('shoot-menu-open');
      const list=document.getElementById('menu-shoot-list');
      const current=list.querySelector('[aria-current="true"]');
      if(current){
        const offset=current.offsetTop;
        if(offset<list.scrollTop||offset+current.offsetHeight>list.scrollTop+list.clientHeight){
          list.scrollTop=Math.max(0,offset-list.clientHeight/3);
        }
      }
      document.getElementById('btn-close-menu').focus({preventScroll:true});
    };
    const closeMenu = () => {
      if(!menuEl.classList.contains('is-open'))return;
      menuEl.classList.remove('is-open');
      menuEl.classList.add('opacity-0','invisible');
      document.documentElement.classList.remove('shoot-menu-open');
      if(menuOpener?.isConnected)menuOpener.focus({preventScroll:true});
      menuEl.inert=true;
      menuEl.setAttribute('aria-hidden','true');
    };
    menuEl.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const buttons=[...menuEl.querySelectorAll('button:not([disabled])')];
      if(!buttons.length)return;
      if(e.shiftKey&&document.activeElement===buttons[0]){
        e.preventDefault();buttons.at(-1).focus();
      }else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){
        e.preventDefault();buttons[0].focus();
      }
    });
    document.getElementById('dock-picker')?.addEventListener('click', openMenu);
    document.getElementById('btn-close-menu').addEventListener('click', closeMenu);

    const lbModal = document.getElementById('lightbox-modal');
    const lbStage = document.getElementById('lb-stage');
    const lbSlot = document.getElementById('lb-photo-slot');
    const lbNavigation = document.getElementById('lb-navigation');
    const lbFrame = document.getElementById('lb-photo-frame');
    const lbImage = document.getElementById('lb-img');
    const lbStatus = document.getElementById('lb-photo-status');
    let lbOpener=null, lbFitFrame=0, lbClosing=false, lbCloseTimer=0, lbScrollY=0;
    // Contain the original pixels within the measured available area. The
    // visible frame has the exact same aspect ratio as the photograph.
    function fitPhotoBounds(iw,ih,availableWidth,availableHeight){
      if(![iw,ih,availableWidth,availableHeight].every(v=>Number.isFinite(v)&&v>0))return null;
      const scale=Math.min(1,availableWidth/iw,availableHeight/ih);
      return {width:iw*scale,height:ih*scale};
    }
    function setLightboxPhotoState(value){
      lbFrame.dataset.photoState=value;
      lbStatus.textContent=value==='error'?'Photo unavailable.':value==='loading'?'Loading photo…':'';
      lbStatus.hidden=value==='ready';
      if(value!=='ready'){
        lbFrame.style.removeProperty('--lb-fit-width');
        lbFrame.style.removeProperty('--lb-fit-height');
      }
    }
    function fitLightboxPhoto(){
      if(lbModal.inert || lbImage.classList.contains('hidden') || lbImage.classList.contains('photo-awaiting') || !lbImage.complete)return;
      const size=fitPhotoBounds(lbImage.naturalWidth,lbImage.naturalHeight,lbSlot.clientWidth,lbSlot.clientHeight);
      if(!size)return;
      lbFrame.style.setProperty('--lb-fit-width',size.width+'px');
      lbFrame.style.setProperty('--lb-fit-height',size.height+'px');
      if(lbFrame.dataset.photoState!=='ready')setLightboxPhotoState('ready');
    }
    function syncLightboxViewport(){
      // Mobile browser chrome, orientation and zoom can make the visual
      // viewport shorter than 100dvh. Explicitly bound the modal to it.
      const heights=[window.innerHeight,document.documentElement.clientHeight,window.visualViewport?.height]
        .filter(v=>Number.isFinite(v)&&v>0);
      if(heights.length)lbModal.style.setProperty('--lb-viewport-height',Math.floor(Math.min(...heights))+'px');
      scheduleLightboxFit();
    }
    function scheduleLightboxFit(){
      if(!lbFitFrame)lbFitFrame=requestAnimationFrame(()=>{lbFitFrame=0;fitLightboxPhoto();});
    }
    lbImage.addEventListener('load',scheduleLightboxFit);
    if('ResizeObserver' in window){
      const lbResizeObserver=new ResizeObserver(scheduleLightboxFit);
      lbResizeObserver.observe(lbSlot);
    }
    window.addEventListener('resize',syncLightboxViewport,{passive:true});
    window.visualViewport?.addEventListener('resize',syncLightboxViewport,{passive:true});
    lbModal.addEventListener('keydown',event=>{
      if(event.key!=='Tab')return;
      const visible=[...lbModal.querySelectorAll('button:not([hidden]):not([disabled])')];
      if(!visible.length)return;
      if(event.shiftKey&&document.activeElement===visible[0]){event.preventDefault();visible.at(-1).focus();}
      else if(!event.shiftKey&&document.activeElement===visible.at(-1)){event.preventDefault();visible[0].focus();}
    });
    function openLightbox(idx) {
      clearTimeout(lbCloseTimer);lbCloseTimer=0;lbClosing=false;lbModal.classList.remove('lb-closing');
      lbOpener=document.activeElement;lbScrollY=window.scrollY||0;state.lbIdx = idx;
      syncLightboxViewport();
      lbModal.scrollTop=0;
      updateLightbox();
      lbModal.inert=false;lbModal.setAttribute('aria-hidden','false');lbModal.classList.remove('opacity-0', 'invisible');document.documentElement.classList.add('lightbox-open');document.getElementById('lb-close').focus({preventScroll:true});
      scheduleLightboxFit();
    }
    function closeLightbox(){
      if(lbModal.classList.contains('invisible')||lbClosing)return;
      lbClosing=true;
      const finish=()=>{
        clearTimeout(lbCloseTimer);lbCloseTimer=0;lbClosing=false;
        lbModal.classList.add('opacity-0','invisible');lbModal.classList.remove('lb-closing');lbModal.inert=true;
        lbModal.setAttribute('aria-hidden','true');document.documentElement.classList.remove('lightbox-open');
        if(Math.abs((window.scrollY||0)-lbScrollY)>2)window.scrollTo({top:lbScrollY,behavior:'instant'});
        lbOpener?.focus({preventScroll:true});
      };
      if(stageReducedMotion()){finish();return;}
      // Keep the modal and underlying page lock until the fade ends.
      lbModal.classList.add('lb-closing');lbCloseTimer=setTimeout(finish,320);
    }
    function updateLightbox() {
      const cur = getCur();
      const f = cur.frames[state.lbIdx] || cur.frames[0];
      if (!f) return;
      const key = `${cur.id}_${state.lbIdx}`;
      const lbImg = document.getElementById('lb-img');
      const lbCanvas = document.getElementById('lb-canvas');
      lbImg.alt=f.label||cur.title||'Expanded photograph';
      lbStage.dataset.multiple=String(cur.frames.length>1);
      lbNavigation.dataset.multiple=String(cur.frames.length>1);
      applyPhotoWithFallback(lbImg, lbCanvas, state.customGallery[key] || f.photo || cur.photo || '', { pos: '50% 50%' });
      document.getElementById('lb-counter').textContent = `${String(state.lbIdx+1).padStart(2,'0')} / ${String(cur.frames.length).padStart(2,'0')}`;
      document.getElementById('lb-title').textContent = f.label;
      document.getElementById('lb-meta').textContent = [cur.title.toUpperCase(),f.cat,f.exif].filter(Boolean).join(' · ');
      for(const id of ['lb-prev','lb-next']){const b=document.getElementById(id);b.hidden=cur.frames.length<2;b.disabled=cur.frames.length<2;}
      scheduleLightboxFit();
    }
    document.getElementById('lb-close').addEventListener('click', closeLightbox);
    document.getElementById('lb-prev').addEventListener('click', () => {
      const len = getCur().frames.length;if(len<2||lbClosing)return;
      state.lbIdx = (state.lbIdx - 1 + len) % len;
      updateLightbox();
    });
    document.getElementById('lb-next').addEventListener('click', () => {
      const len = getCur().frames.length;if(len<2||lbClosing)return;
      state.lbIdx = (state.lbIdx + 1) % len;
      updateLightbox();
    });

    const bookBack = document.getElementById('book-backdrop');
    const bookDraw = document.getElementById('book-drawer');
    let bookOpener=null, bookCloseTimer=0, bookClosing=false;
    const bookButtons=[document.getElementById('dock-book'),document.getElementById('footer-book')];
    const openBook = (e) => {
      if(!bookDraw.inert||bookClosing)return;
      clearTimeout(bookCloseTimer);
      bookOpener=e?.currentTarget||document.activeElement;
      document.documentElement.classList.add('book-open');
      bookButtons.forEach(b=>b?.setAttribute('aria-expanded','true'));
      bookBack.classList.remove('opacity-0','invisible');
      bookDraw.classList.remove('translate-x-full');
      bookDraw.inert=false;
      document.getElementById('btn-close-book').focus({preventScroll:true});
      if(dockEl)dockEl.inert=true;
    };
    const closeBook = () => {
      if(bookDraw.inert||bookClosing)return;
      bookClosing=true;
      document.documentElement.classList.add('book-closing');
      bookButtons.forEach(b=>b?.setAttribute('aria-expanded','false'));
      bookDraw.inert=true;
      bookBack.classList.add('opacity-0','invisible');
      bookDraw.classList.add('translate-x-full');
      const finish=()=>{
        bookClosing=false;
        document.documentElement.classList.remove('book-open','book-closing');
        if(dockEl)dockEl.inert=false;
        dockScrollAnchor=window.scrollY;
        syncDockTone(true);
        if(bookOpener?.isConnected&&bookOpener.tabIndex!==-1)bookOpener.focus({preventScroll:true});
      };
      const reduced=state.calmMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(reduced)finish();else bookCloseTimer=setTimeout(finish,340);
    };
    document.getElementById('dock-book').addEventListener('click', openBook);
    document.getElementById('footer-book')?.addEventListener('click', openBook);
    document.getElementById('bc-book-edge').addEventListener('click', openBook);
    document.getElementById('btn-close-book').addEventListener('click', closeBook);
    bookBack.addEventListener('click', closeBook);

    document.querySelectorAll('#book-packages button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#book-packages button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.activePkg = btn.dataset.pkg;
        const concert=state.activePkg==='CONCERT COVERAGE',field=document.getElementById('bk-char');
        field.setAttribute('aria-label',concert?'Artist or event':'Character');
        field.placeholder=concert?'Artist / event name':'Character (e.g. Shinobu Kocho)';
        field.previousElementSibling.textContent=concert?'Artist / event':'Character';
        document.getElementById('bk-notes').placeholder=concert?'Venue, performance details, coverage needs...':'Lighting mood, props, location ideas...';
      });
    });

    let lastBookingText = '';
    document.getElementById('book-form').addEventListener('submit', async e=>{
 e.preventDefault();const form=e.currentTarget,btn=form.querySelector('[type=submit]');
 const name=document.getElementById('bk-name').value.trim(), email=document.getElementById('bk-contact').value.trim(),character=document.getElementById('bk-char').value.trim(),date=document.getElementById('bk-date').value||'Flexible',notes=document.getElementById('bk-notes').value.trim();
 const message=[(state.activePkg==='CONCERT COVERAGE'?'Artist / event: ':'Character: ')+character,'Date: '+date,'Shoot type: '+state.activePkg,'Notes: '+notes].join('\n');
 btn.disabled=true;btn.textContent='SENDING…';
 try{const r=await fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,message})});const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to send');lastBookingText=message;document.getElementById('book-confirm-text').textContent='Your inquiry has been received. Yamada Yui will contact you about availability.';form.classList.add('hidden');document.getElementById('book-confirm').classList.remove('hidden');showToast('INQUIRY SENT');}
 catch(err){showToast(err.message,'!')}finally{btn.disabled=false;btn.innerHTML='SEND INQUIRY <span class="yui-accent-arrow" aria-hidden="true">↗</span>'}
 });
 document.getElementById('btn-book-again').addEventListener('click', () => {
      document.getElementById('book-confirm').classList.add('hidden');
      document.getElementById('book-form').classList.remove('hidden');
    });
    document.getElementById('btn-download-booking').addEventListener('click', () => {
      const blob = new Blob([lastBookingText], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `shoot-brief-${getCur().id}.txt`;
      a.click();
      showToast('DOWNLOADED .TXT');
    });

    const custBack = document.getElementById('customize-backdrop');
    const custDraw = document.getElementById('customize-drawer');
    const customizeOpener=document.getElementById('btn-open-customize');
    const openCust = () => {
      document.documentElement.classList.add('customize-open');customizeOpener.setAttribute('aria-expanded','true');
      custBack.classList.remove('opacity-0', 'invisible');
      custDraw.classList.remove('translate-x-full');
      custDraw.inert = false;document.getElementById('btn-close-customize').focus({preventScroll:true});
    };
    const closeCust = () => {
      if(custDraw.inert)return;
      document.documentElement.classList.remove('customize-open');customizeOpener.setAttribute('aria-expanded','false');
      customizeOpener.focus({preventScroll:true});
      custBack.classList.add('opacity-0', 'invisible');
      custDraw.inert = true;
      custDraw.classList.add('translate-x-full');
    };
    document.getElementById('btn-open-customize').addEventListener('click', openCust);
    document.getElementById('btn-close-customize').addEventListener('click', closeCust);
    custBack.addEventListener('click', closeCust);
    for(const drawer of [bookDraw,custDraw]) drawer.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const controls=[...drawer.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled])')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');if(!controls.length)return;const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus({preventScroll:true});}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus({preventScroll:true});}});

    document.querySelectorAll('#theme-swatches button').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.themePick;
        document.querySelectorAll('#theme-swatches button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.body.dataset.theme = picked;
        syncThemeMeta(picked);
        const mapped = picked === 'cream' ? 'cream' : 'sage';
        if (typeof applyThemeMode === 'function') applyThemeMode(mapped, true);
      });
    });

    function syncAccentButtons(){document.querySelectorAll('#accent-swatches button').forEach(b=>{const chosen=b.dataset.accent===state.accentOverride;b.setAttribute('aria-pressed',String(chosen));if(b.classList.contains('choice-btn'))b.classList.toggle('active',chosen);});}
    syncAccentButtons();
    document.querySelectorAll('#accent-swatches button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.accentOverride = btn.dataset.accent;safeWriteStorage('yuihhh_accent_v1',state.accentOverride);syncAccentButtons();
        applyAccent();
        showToast('ACCENT UPDATED');
      });
    });

    // Only deliberate real taps receive a short pulse. Never buzz while scrolling,
    // animating, playing media, accepting a synthetic click, or retrying an API.
    const hapticOption = document.getElementById('opt-haptic-toggle');
    const hapticSupported = typeof navigator.vibrate === 'function';
    let hapticEnabled=safeReadStorage(HAPTIC_KEY)!==false;
    hapticOption.checked=hapticEnabled;
    const hapticSupport=document.getElementById('haptic-support');
    hapticSupport.textContent=hapticSupported
      ? 'A light pulse on supported touch controls.'
      : 'Your browser may only support native switch feedback.';
    hapticOption.addEventListener('change',()=>{hapticEnabled=hapticOption.checked;safeWriteStorage(HAPTIC_KEY,hapticEnabled)});
    document.addEventListener('click',event=>{
      if(!hapticEnabled||!hapticSupported||!event.isTrusted||event.detail===0)return;
      if(event.pointerType && event.pointerType!=='touch' && event.pointerType!=='pen')return;
      if(!event.pointerType && !matchMedia('(pointer:coarse)').matches)return;
      const control=event.target.closest?.('#floating-dock button,#floating-dock a,#bc-next,#bc-prev,#flip-like-btn,#lb-next,#lb-prev,#lb-close,#btn-open-customize,#btn-close-customize,#footer-book,#hero-title-language,#gallery-grid .gallery-card,.shoot-menu-row,#book-packages button,.faq-item summary,#faq-toggle-all,#bc-exit-fullscreen');
      if(!control||control.disabled||control.getAttribute('aria-hidden')==='true')return;
      try{navigator.vibrate(12)}catch{}
    },{capture:true,passive:true});
    document.getElementById('opt-motion-toggle').addEventListener('click', (e) => {
      state.calmMotion = !state.calmMotion;safeWriteStorage('yuihhh_calm_motion_v1',state.calmMotion);
      document.body.classList.toggle('calm-motion', state.calmMotion);
      updateMarqueeMotion();
      e.target.textContent = state.calmMotion ? 'Calm Reduced' : 'Full Flowing';
      e.target.classList.toggle('active', !state.calmMotion);
      updateScrubTexts();refreshEdgeText();
    });
    document.getElementById('opt-marquee-toggle').addEventListener('click', (e) => {
      state.marqueeOn = !state.marqueeOn;
      e.target.textContent = `Ticker motion: ${state.marqueeOn ? 'ON' : 'OFF'}`;
      e.target.classList.toggle('active', state.marqueeOn);
      updateMarqueeMotion();
    });
    document.getElementById('opt-scrub-toggle').addEventListener('click', (e) => {
      state.scrubOn = !state.scrubOn;
      e.target.textContent = `Scroll Scrub: ${state.scrubOn ? 'ON' : 'OFF'}`;
      e.target.classList.toggle('active', state.scrubOn);
      updateScrubTexts();refreshEdgeText();
    });
    document.getElementById('opt-peak-toggle').addEventListener('click', (e) => {
      state.peakFxOn = !state.peakFxOn;
      e.target.textContent = `Peak-End FX: ${state.peakFxOn ? 'ON' : 'OFF'}`;
      e.target.classList.toggle('active', state.peakFxOn);
    });
    const cursorOpt=document.getElementById('opt-cursor-toggle');
    function syncCursorOption(){document.getElementById('custom-cursor')?.classList.toggle('enabled',state.cursorOn);const usable=!smallPhotoMode()&&hasFinePointer;cursorOpt.disabled=!usable;cursorOpt.textContent=usable?`Custom Cursor: ${state.cursorOn ? 'ON' : 'OFF'}`:'Custom Cursor · desktop only';cursorOpt.classList.toggle('active',usable&&state.cursorOn);}
    syncCursorOption();window.addEventListener('resize',syncCursorOption,{passive:true});
    cursorOpt.addEventListener('click', (e) => {
      state.cursorOn = !state.cursorOn;safeWriteStorage('yuihhh_custom_cursor_v1',state.cursorOn);
      const curEl = document.getElementById('custom-cursor');
      if (curEl) curEl.classList.toggle('enabled', state.cursorOn);
      e.target.textContent = `Custom Cursor: ${state.cursorOn ? 'ON' : 'OFF'}`;
      e.target.classList.toggle('active', state.cursorOn);
    });

    document.getElementById('prof-wordmark').addEventListener('input', (e) => {
      const val = e.target.value || 'yui.hhh';
      applySplitText(document.getElementById('btn-wordmark'), val);
    });
    document.getElementById('prof-handle').addEventListener('input', (e) => {
      state.handle = e.target.value || DEFAULT_HANDLE;
      syncHandleUI();
      document.getElementById('wm-handle').textContent = state.handle;
      renderMarquee();
    });
    document.getElementById('prof-copyright').addEventListener('input', (e) => {
      document.getElementById('bc-copyright').textContent = e.target.value || `© 2026 ${state.handle}`;
    });

    document.getElementById('btn-add-shoot').addEventListener('click', () => {
      const titleEl = document.getElementById('new-shoot-title');
      const title = titleEl.value.trim();
      const sub = document.getElementById('new-shoot-sub').value.trim() || 'Custom Editorial Set';
      const acc = document.getElementById('new-shoot-accent').value || '#e0a96d';
      if (!title) {
        titleEl.classList.remove('error-shake');
        void titleEl.offsetWidth;
        titleEl.classList.add('error-shake');
        titleEl.focus();
        showToast('ENTER A CHARACTER TITLE', '!');
        return;
      }
      const rgb = hexToRGB(acc);
      state.shoots.push({
        id: `custom-${Date.now()}`,
        title: title,
        subtitle: sub,
        series: 'CUSTOM SHOOT',
        year: '2026',
        cosplayer: state.handle,
        role: 'PHOTOGRAPHY / GRADE',
        location: 'STUDIO STAGE',
        accent: acc,
        accentRGB: rgb,
        bgDark: '#121010',
        bgGlow: `rgba(${rgb.join(',')},0.42)`,
        lore: `CUSTOM EDITORIAL SHOOT FOR ${title.toUpperCase()} BY ${state.handle.toUpperCase()}. UPLOAD LOCAL FRAMES TO FILL THE ARCHIVE.`,
        iso: '200', shutter: '1/250S', aperture: 'F/1.8', focal: '85MM', lights: 'STUDIO RIG',
        frames: [
          { cat: 'PORTRAIT', label: `${title} Portrait`, exif: '85MM · F/1.8', span: 'md:col-span-7 aspect-[16/10]' },
          { cat: 'DETAIL', label: `${title} Detail`, exif: '50MM · F/2.0', span: 'md:col-span-5 aspect-[4/5]' }
        ],
        props: [{ name: 'HERO PROP', note: 'Custom crafted cosplay accessory' }],
        palette: [{ name: 'PRIMARY ACCENT', hex: acc }, { name: 'STUDIO SHADOW', hex: '#121010' }],
        testimonials: [{ name: state.handle, role: 'COSPLAYER', quote: '"READY FOR LOCAL PHOTO UPLOADS."' }]
      });
      safeWriteStorage(STORAGE_KEY, state.shoots);
      state.idx = state.shoots.length - 1;
      document.getElementById('new-shoot-title').value = '';
      document.getElementById('new-shoot-sub').value = '';
      renderAll();
      closeCust();
      showToast(`ADDED ${title.toUpperCase()}`);
    });

    /* Safe two-step reset (no confirm() dialog) */
    let resetArmed = false;
    let resetTimer = null;
    const resetBtn = document.getElementById('btn-reset-defaults');
    resetBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = 'TAP AGAIN TO CONFIRM RESET';
        resetBtn.classList.add('active');
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          resetArmed = false;
          resetBtn.textContent = 'RESET SAVED DATA';
          resetBtn.classList.remove('active');
        }, 3500);
        return;
      }
      resetArmed = false;
      clearTimeout(resetTimer);
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(LIKES_KEY);
        localStorage.removeItem(THEME_MODE_KEY);
        localStorage.removeItem('yuihhh_calm_motion_v1');
        localStorage.removeItem('yuihhh_accent_v1');
        localStorage.removeItem('yuihhh_custom_cursor_v1');
      } catch (err) { /* ignore */ }
      location.reload();
    });

    /* =========================================================================
       FLIP-DIGIT LIKE COUNTER, 3-WAY THEME SWITCH & QUICK SEND KEY
       ========================================================================= */
    // One anonymous visitor token per browser; the aggregate tally lives on the server.
    const LIKE_VISITOR_KEY='frameww_like_visitor_v1';
    let likeVisitor=safeReadStorage(LIKE_VISITOR_KEY);
    if(typeof likeVisitor!=='string'||!/^[a-f0-9]{32}$/i.test(likeVisitor)){likeVisitor=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');safeWriteStorage(LIKE_VISITOR_KEY,likeVisitor);}
    const shootLikesMap=Object.create(null),pendingLikes=new Set();
    let likeReady=false,likeOnline=false,likeRefreshActive=false,likeEpoch=0,lastLikeRefresh=0;
    function likeEntry(id){return shootLikesMap[id]||(shootLikesMap[id]={count:0,liked:false});}
    async function likeAPI(options={}){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);try{const res=await fetch('/api/likes',{...options,cache:'no-store',signal:controller.signal,headers:{'X-Frame-Visitor':likeVisitor,...(options.headers||{})}});const d=await res.json();if(!res.ok)throw Error(d.error||'Like could not sync');return d;}finally{clearTimeout(timer);}}
    async function refreshLikes(force=false){if(likeRefreshActive||pendingLikes.size||(!force&&Date.now()-lastLikeRefresh<10000))return;likeRefreshActive=true;const epoch=likeEpoch;try{const d=await likeAPI();if(epoch!==likeEpoch||pendingLikes.size)return;for(const shoot of state.shoots){const e=likeEntry(shoot.id);e.count=Math.max(0,Number(d.counts?.[shoot.id])||0);e.liked=d.liked?.[shoot.id]===true;}likeOnline=true;lastLikeRefresh=Date.now();}catch{if(epoch===likeEpoch)likeOnline=false;}finally{likeRefreshActive=false;likeReady=true;if(state.shoots.length)syncFlipCounterUI();}}
    window.addEventListener('focus',()=>{if(likeReady)refreshLikes();});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&likeReady)refreshLikes();});
    // Synchronize related tabs without polling continuously or consuming extra credits.
    window.addEventListener('storage',e=>{if(e.key==='frameww_like_changed_v1'&&likeReady)refreshLikes(true);});

    function buildFlipDrums() {
      const container = document.getElementById('flip-drums');
      if (!container) return;
      container.innerHTML = '';
      for (let d = 0; d < 3; d++) {
        const drum = document.createElement('div');
        drum.className = 'flip-drum';
        const strip = document.createElement('div');
        strip.className = 'flip-drum-strip';
        for (let n = 0; n <= 9; n++) {
          const digit = document.createElement('div');
          digit.className = 'flip-drum-digit';
          digit.textContent = String(n);
          strip.appendChild(digit);
        }
        drum.appendChild(strip);
        container.appendChild(drum);
      }
    }

    function syncFlipCounterUI() {
      const curId = getCur().id;
      const entry = likeEntry(curId);
      const str = String(Math.min(999, Math.max(0, entry.count))).padStart(3, '0');
      const strips = document.querySelectorAll('#flip-drums .flip-drum-strip');
      strips.forEach((strip, i) => {
        const val = parseInt(str[i], 10) || 0;
        strip.style.transform = `translate3d(0, ${-val * 42}px, 0)`;
      });
      const btn = document.getElementById('flip-like-btn');
      const svg = document.getElementById('flip-heart-svg');
      const led = document.getElementById('flip-led');
      if (btn) {
        btn.classList.toggle('is-liked', entry.liked);
        btn.setAttribute('aria-pressed', String(entry.liked));
        btn.disabled=!likeReady||pendingLikes.has(curId);btn.setAttribute('aria-busy',String(!likeReady||pendingLikes.has(curId)));btn.setAttribute('aria-label',entry.liked?'Unlike shoot':'Like shoot');
      }
      if (svg) {
        svg.setAttribute('fill', entry.liked ? 'var(--accent)' : 'none');
        svg.style.stroke = entry.liked ? 'var(--accent)' : 'currentColor';
      }
      if (led) led.classList.toggle('is-on', entry.liked);
      const label=document.getElementById('flip-likes-label'), status=document.getElementById('flip-likes-status');if(label)label.textContent=!likeReady?'SYNCING…':(!likeOnline?'LIKES · OFFLINE':entry.count>999?'999+ LIKES':'TOTAL LIKES');if(status)status.textContent=!likeReady?'Loading shared likes':`${entry.count} total likes${entry.liked?', liked by you':''}${likeOnline?'':', offline'}`;
    }

    const flipLikeBtn = document.getElementById('flip-like-btn');
    if (flipLikeBtn) {
      flipLikeBtn.addEventListener('click', async (e) => {
        if(!likeReady)return;const curId=getCur().id;if(pendingLikes.has(curId))return;
        const entry=likeEntry(curId),old={...entry},desired=!old.liked;pendingLikes.add(curId);likeEpoch++;
        entry.liked=desired;entry.count=Math.max(0,old.count+(desired?1:-1));syncFlipCounterUI();
        if(desired)spawnPeakBurst(e.clientX,e.clientY,getCur().accent);
        try{const d=await likeAPI({method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({shoot:curId,liked:desired})});entry.count=d.count;entry.liked=d.liked;likeOnline=true;lastLikeRefresh=Date.now();safeWriteStorage('frameww_like_changed_v1',Date.now());}
        catch(err){Object.assign(entry,old);likeOnline=false;showToast('LIKE NOT SAVED · TRY AGAIN','!');}
        finally{pendingLikes.delete(curId);if(state.shoots.length)syncFlipCounterUI();}
      });
    }

    const themeDetentBtns = document.querySelectorAll('#theme-detent-track .theme-detent-btn');
    const themeDetentThumb = document.getElementById('theme-detent-thumb');
    const THEME_MODE_ORDER = ['light', 'auto', 'dark'];
    function applyThemeMode(mode, silent) {
      const detentMode = mode;
      document.body.dataset.themeChoice=mode;
      const idx = Math.max(0, THEME_MODE_ORDER.indexOf(detentMode));
      if (themeDetentThumb) themeDetentThumb.style.transform = `translate3d(${idx * 100}%, 0, 0)`;
      themeDetentBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === detentMode)));
      const themeName = mode === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'sage') : mode === 'light' ? 'paper' : mode;
      document.body.dataset.theme = themeName;
      syncThemeMeta(themeName);
      document.querySelectorAll('#theme-swatches button').forEach(sw => {
        const selected=sw.dataset.themePick===mode;sw.classList.toggle('active',selected);sw.setAttribute('aria-pressed',String(selected));
      });
      safeWriteStorage(THEME_MODE_KEY, mode);

    }
    themeDetentBtns.forEach(btn => btn.addEventListener('click', () => applyThemeMode(btn.dataset.mode, false)));
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if((safeReadStorage(THEME_MODE_KEY)||'auto')==='auto')applyThemeMode('auto',true);});

    const quickNoteInput = document.getElementById('quick-note-input');
    const quickNoteWrap = document.getElementById('quick-note-wrap');
    const quickNoteClear = document.getElementById('quick-note-clear');
    const quickSendKey = document.getElementById('quick-send-key');
    const sendKeyStatus = document.getElementById('send-key-status');

    function syncQuickNoteHasValue() {
      if (quickNoteWrap && quickNoteInput) {
        quickNoteWrap.classList.toggle('has-value', quickNoteInput.value.length > 0);
      }
    }
    if (quickNoteInput) quickNoteInput.addEventListener('input', syncQuickNoteHasValue);

    if (quickNoteClear && quickNoteInput) {
      quickNoteClear.addEventListener('click', () => {
        if (!quickNoteInput.value) return;
        quickNoteInput.classList.add('is-dissolving');

        setTimeout(() => {
          quickNoteInput.value = '';
          quickNoteInput.classList.remove('is-dissolving');
          syncQuickNoteHasValue();
          quickNoteInput.focus();
        }, 220);
      });
    }

    if (quickSendKey && quickNoteInput && sendKeyStatus) {
      const fireSendKey = () => {
        const msg = quickNoteInput.value.trim();
        if (!msg) {
          quickNoteInput.classList.remove('error-shake');
          void quickNoteInput.offsetWidth;
          quickNoteInput.classList.add('error-shake');
          quickNoteInput.focus();

          showToast('TYPE A QUICK NOTE FIRST', '!');
          return;
        }
        quickSendKey.classList.add('is-pressed');
        swapTextLabel(sendKeyStatus, 'SENT ✓');

        const notesField = document.getElementById('bk-notes');
        if (notesField) {
          notesField.value = notesField.value ? `${notesField.value}\n${msg}` : msg;
        }
        const rect = quickSendKey.getBoundingClientRect();
        spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
        quickNoteInput.classList.add('is-dissolving');
        setTimeout(() => {
          quickNoteInput.value = '';
          quickNoteInput.classList.remove('is-dissolving');
          syncQuickNoteHasValue();
        }, 240);
        setTimeout(() => quickSendKey.classList.remove('is-pressed'), 160);
        setTimeout(() => swapTextLabel(sendKeyStatus, 'READY'), 1800);
        showToast('NOTE ADDED TO BRIEF');
      };
      quickSendKey.addEventListener('click', fireSendKey);
      quickNoteInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); fireSendKey(); }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target && e.target.tagName) || '') && e.key!=='Escape') return;
      if (e.key === 'Escape') {
        closeMenu();
        closeLightbox();
        closeBook();
        closeCust();
        setStageExpanded(false);
        if (dockManualOpen && (window.scrollY || 0) >= 96) {
          dockManualOpen = false;
          setDockCollapsed(true);
        }
      }
      if (!lbModal.classList.contains('invisible')) {
        if (e.key === 'ArrowRight') document.getElementById('lb-next').click();
        if (e.key === 'ArrowLeft') document.getElementById('lb-prev').click();
      }
    });

    /* =========================================================================
       SAFE BOOTSTRAP & PRELOADER
       Always dismisses the preloader even if a browser blocks storage or canvas
       ========================================================================= */
    const preloaderEl = document.getElementById('preloader');
    const skipIntro=window.yuiIntroSession?.seen===true;
    // Match saved Appearance from the first loading frame, before portfolio hydration.
    const loadingMode=safeReadStorage(THEME_MODE_KEY);
    const initialThemeMode=['light','auto','dark','cream','sage'].includes(loadingMode)?loadingMode:'auto';document.body.dataset.theme=initialThemeMode==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'sage'):initialThemeMode==='light'?'paper':initialThemeMode;
    const loadingAccent=safeReadStorage('yuihhh_accent_v1'),loadingAuto=safeReadStorage('yuihhh_auto_accent_v1');
    const loadingHex=/^#[0-9a-f]{6}$/i.test(loadingAccent||'')?loadingAccent:loadingAuto;
    if(/^#[0-9a-f]{6}$/i.test(loadingHex||''))document.documentElement.style.setProperty('--accent',loadingHex);
    if(state.calmMotion)document.body.classList.add('calm-motion');

    // Rotate one short line on each fresh visit; never replay immediately if storage is available.
    const loaderLines=['Chasing the light…','Awoo—Lion up!','Pouncing on good light…','Lions rumble, evil crumble!','One frame at a time…',"Here's to a safe journey ahead."];
    const loaderLineKey='yuihhh_loader_line_v1';
    let last=Number(safeReadStorage(loaderLineKey)??-1);
    if(!Number.isInteger(last)||last< -1||last>=loaderLines.length)last=-1;
    const lineIndex=(last+1)%loaderLines.length;
    const loaderStatus=document.getElementById('preloader-status');if(loaderStatus)loaderStatus.textContent=loaderLines[lineIndex];
    if(!skipIntro)safeWriteStorage(loaderLineKey,lineIndex);
    // One continuous frame-driven transform; no CSS-animation handoff or forced layout.
    const loaderProgress=preloaderEl?.querySelector('.preloader-track>span');
    let preloaderClosing=false,preloaderRequested=false,loaderFrame=0,loaderValue=.08;
    const loaderBegan=performance.now();
    const loaderReduced=()=>state.calmMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
    function paintLoader(value){
      loaderValue=Math.max(loaderValue,Math.min(1,value));
      if(loaderProgress)loaderProgress.style.transform='scaleX('+loaderValue+')';
    }
    function initialLoaderTick(now){
      loaderFrame=0;
      if(preloaderClosing||loaderReduced()||!loaderProgress)return;
      const t=Math.min(1,(now-loaderBegan)/1700);
      paintLoader(.08+.78*(1-Math.pow(1-t,2.4)));
      if(t<1)loaderFrame=requestAnimationFrame(initialLoaderTick);
    }
    if(loaderProgress&&!skipIntro&&!loaderReduced())loaderFrame=requestAnimationFrame(initialLoaderTick);
    function revealLoadedPage(){
      document.body.classList.add('app-ready');
      preloaderEl.classList.add('done');
      window.yuiIntroSession?.mark();
      // An explicit same-site concert booking link opens the form, never submits it.
      const bookingMode=new URLSearchParams(location.search).get('book');
      if(bookingMode==='general')openBook({currentTarget:document.getElementById('footer-book')});
      if(bookingMode==='concert'){
        document.querySelector('#book-packages [data-pkg="CONCERT COVERAGE"]')?.click();
        openBook({currentTarget:document.getElementById('footer-book')});
      }
    }
    function finishPreloader() {
      if(!preloaderEl||preloaderRequested)return;
      preloaderRequested=true;
      if(skipIntro||loaderReduced()||document.hidden){preloaderClosing=true;cancelAnimationFrame(loaderFrame);paintLoader(1);revealLoadedPage();return;}
      // Continue the same rising value until the minimum dwell has elapsed.
      const dwell=Math.max(0,1450-performance.now());
      setTimeout(()=>{
        preloaderClosing=true;cancelAnimationFrame(loaderFrame);
        if(loaderReduced()||document.hidden){paintLoader(1);revealLoadedPage();return;}
        const from=loaderValue,began=performance.now();
        let finished=false;
        const finish=()=>{if(finished)return;finished=true;cancelAnimationFrame(loaderFrame);paintLoader(1);setTimeout(revealLoadedPage,85);};
        const settle=now=>{
          if(loaderReduced()||document.hidden){finish();return;}
          const t=Math.min(1,(now-began)/340),eased=1-Math.pow(1-t,3);
          paintLoader(from+(1-from)*eased);
          if(t<1)loaderFrame=requestAnimationFrame(settle);else finish();
        };
        loaderFrame=requestAnimationFrame(settle);
        setTimeout(finish,520);
      },dwell);
    }

    let appBooted = false;
    function bootApp() {
      if (appBooted) return;
      appBooted = true;
      try {
        buildFlipDrums();
        document.getElementById('btn-wordmark').replaceChildren(document.createTextNode('yui'),Object.assign(document.createElement('span'),{className:'wordmark-dot',textContent:'.'}),document.createTextNode('hhh'));
        document.querySelectorAll('.reveal-split').forEach(el => applySplitText(el));
        renderAll();
        const savedThemeMode = safeReadStorage(THEME_MODE_KEY);
        applyThemeMode([...THEME_MODE_ORDER,'cream','sage'].includes(savedThemeMode)?savedThemeMode:'auto',true);
        if (state.calmMotion) {
          document.body.classList.add('calm-motion');
          const mt = document.getElementById('opt-motion-toggle');
          if (mt) { mt.textContent = 'Calm Reduced'; mt.classList.remove('active'); }
        }
        setDockTabIndex(false);
        updateDock(window.scrollY || 0, true);
        const ticker=document.getElementById('marquee-section');
        if(ticker && 'IntersectionObserver' in window){
          const tickerObserver=new IntersectionObserver(([entry])=>ticker.classList.toggle('ticker-offscreen',!entry.isIntersecting),{rootMargin:'80px'});
          tickerObserver.observe(ticker);
        }
        const stageCard=document.getElementById('bc-card');
        if(stageCard && 'IntersectionObserver' in window){
          const raysObserver=new IntersectionObserver(([entry])=>stageCard.classList.toggle('rays-in-view',entry.isIntersecting),{threshold:0});
          raysObserver.observe(stageCard);
        }
        if(desktopIO && desktopMotion.matches){
          const motionObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('motion-offscreen',!e.isIntersecting)),{rootMargin:'80px'});
          ['marquee-section','bc-card'].forEach(id=>{const el=document.getElementById(id);if(el)motionObserver.observe(el);});
        }
      } catch (err) {
        console.error('yui.hhh boot warning:', err);
      }

      finishPreloader();
    }

    // Client vault: real request state, no access code echoed into the terminal log.
    const clientTerminal=document.getElementById('client-terminal');
    const clientForm=document.getElementById('client-form');
    const clientField=document.getElementById('client-code');
    const clientResults=document.getElementById('client-results');
    const clientSubmit=document.getElementById('client-submit');
    const clientReset=document.getElementById('client-reset');
    let clientRequest=null,clientDownload=null;
    const cancelClientDownload=()=>{clientDownload?.abort();clientDownload=null;};
    const lightboxDownload=document.getElementById('client-lightbox-download');
    const clientPreview=new URLSearchParams(location.search).get('clientPreview')==='1';
    const previewCode='FRAME-DEMO';
    const previewCollection={title:'DEMO · Sample client collection',photos:[{src:'/photos/YUI_3377.webp',title:'Sample frame 01'},{src:'/photos/YUI_3244.webp',title:'Sample frame 02'},{src:'/photos/YUI_3166-revised.webp',title:'Sample frame 03'}]};
    if(clientPreview){
      const hint=document.createElement('aside');hint.className='client-preview-banner';hint.innerHTML='<p class="mono-ui">DEMO ONLY · PUBLIC SAMPLE IMAGES</p><p>Try the actual client experience. Use <strong>FRAME-DEMO</strong> to unlock the sample collection.</p><a href="/admin">← Back to Studio</a>';clientTerminal.before(hint);
    }
    function setDownloadLink(link,p,i){link.href=FrameDownloads.urlFor(p);link.download=FrameDownloads.fileName(p,i);link.referrerPolicy='no-referrer';link.hidden=false;}
    function renderClientCollection(d){
        const toolbar=document.createElement('div');toolbar.className='client-download-toolbar';
        const title=document.createElement('h3');title.textContent=d.title;toolbar.append(title);
        if(d.photos.length){
          const bulk=document.createElement('button');bulk.type='button';bulk.className='client-download-all mono-ui';bulk.textContent='↓ Download all · ZIP';
          const progress=document.createElement('p');progress.className='client-download-status';progress.setAttribute('role','status');progress.setAttribute('aria-live','polite');
          toolbar.append(bulk,progress);
          bulk.addEventListener('click',async()=>{
            if(clientDownload)return;const controller=new AbortController();clientDownload=controller;bulk.disabled=true;
            try{
              const zip=await FrameDownloads.makeZip(d.photos,{signal:controller.signal,progress:(n,total)=>{progress.textContent=`Preparing ${n} / ${total} photos…`;}});
              if(clientDownload!==controller)return;
              FrameDownloads.saveBlob(zip,FrameDownloads.safeName(d.title,'client-gallery')+'.zip');progress.textContent='ZIP prepared. Check your downloads.';
            }catch(err){if(clientDownload===controller)progress.textContent=err.message||'Download failed. Please try again.';}
            finally{if(clientDownload===controller){clientDownload=null;bulk.disabled=false;}}
          });
        }
        clientResults.append(toolbar);
        d.photos.forEach((p,i)=>{
          const card=document.createElement('article');card.className='client-photo-card';
          const b=document.createElement('button');b.type='button';b.className='client-result';
          b.style.setProperty('--result-delay',Math.min(i,5)*65+'ms');
          const img=document.createElement('img');img.src=p.src;img.alt=p.title;img.loading='lazy';
          const text=document.createElement('span');text.textContent=p.title;b.append(img,text);
          b.addEventListener('click',e=>{const ci=document.getElementById('client-image'),dialog=document.getElementById('client-dialog');ci.src=p.src;ci.alt=p.title;setDownloadLink(lightboxDownload,p,i);dialog.showModal();const r=dialog.getBoundingClientRect(),bRect=b.getBoundingClientRect(),x=e.detail?e.clientX:bRect.left+bRect.width/2,y=e.detail?e.clientY:bRect.top+bRect.height/2;const clamp=(v,bound)=>Math.max(-bound,Math.min(bound,v));dialog.style.transformOrigin=`${Math.max(10,Math.min(90,(x-r.left)/Math.max(1,r.width)*100))}% ${Math.max(10,Math.min(90,(y-r.top)/Math.max(1,r.height)*100))}%`;dialog.style.setProperty('--arc-x',clamp((x-r.left-r.width/2)*.045,20)+'px');dialog.style.setProperty('--arc-y',clamp((y-r.top-r.height/2)*.045,18)+'px');});
          const link=document.createElement('a');link.className='client-download-link mono-ui';link.textContent='↓ Download photo';link.setAttribute('aria-label','Download '+p.title);setDownloadLink(link,p,i);
          card.append(b,link);clientResults.append(card);
        });
        clientPhase('success',d.photos.length? 'Access granted. '+d.photos.length+' photograph'+(d.photos.length===1?'':'s')+' available below.':'Access granted. No photos have been delivered yet.');
        // Retain the validated code so shared links visibly prefill the vault.
    }
    function clientPhase(phase, message){
      clientTerminal.dataset.phase=phase;
      document.getElementById('terminal-phase').textContent=({ready:'READY',loading:'CHECKING',success:'UNLOCKED',error:'RETRY'})[phase];
      document.getElementById('terminal-status-icon').textContent=({ready:'·',loading:'…',success:'✓',error:'!'})[phase];
      document.getElementById('client-status').textContent=message;
      clientSubmit.disabled=phase==='loading';
      clientSubmit.firstChild.nodeValue=phase==='loading'?'Checking code… ':'Open gallery ';
      clientReset.textContent=phase==='loading'?'Cancel':'Clear';
      clientForm.setAttribute('aria-busy',String(phase==='loading'));
      clientField.setAttribute('aria-invalid',String(phase==='error'));
    }
    function clearClient(){
      cancelClientDownload();lightboxDownload.hidden=true;lightboxDownload.removeAttribute('href');
      if(clientRequest)clientRequest.abort();
      clientRequest=null;clientResults.replaceChildren();clientField.value='';
      document.getElementById('client-image').removeAttribute('src');
      clientPhase('ready','Waiting for your access code.');
      clientField.focus({preventScroll:true});
    }
    async function openClient(code){
      clientField.value=code;
      cancelClientDownload();lightboxDownload.hidden=true;lightboxDownload.removeAttribute('href');
      if(clientPreview){clientResults.replaceChildren();if(code!==previewCode){clientPhase('error','Demo mode: enter FRAME-DEMO to preview the sample collection.');return;}renderClientCollection(previewCollection);return;}
      if(!code){clientPhase('error','Enter the share code from your photographer.');clientField.focus();return;}
      if(clientRequest)clientRequest.abort();
      const controller=new AbortController();
      clientRequest=controller;
      clientResults.replaceChildren();
      clientPhase('loading','Verifying gallery access…');
      const timeout=setTimeout(()=>controller.abort('timeout'),20000);
      try{
        const r=await fetch('/api/client?code='+encodeURIComponent(code),{signal:controller.signal,cache:'no-store'});
        const d=await r.json();
        if(clientRequest!==controller)return;
        if(!r.ok)throw Error(d.error||'Unable to access gallery.');
        renderClientCollection(d);
      }catch(err){
        if(clientRequest!==controller)return;
        clientPhase('error',controller.signal.aborted?'Request timed out. Please try again.':err.message||'Unable to access gallery. Try again.');
      }finally{
        clearTimeout(timeout);if(clientRequest===controller)clientRequest=null;
      }
    }
    clientForm.addEventListener('submit',e=>{e.preventDefault();openClient(clientField.value.trim())});
    clientReset.addEventListener('click',clearClient);
    clientField.addEventListener('input',()=>{if(clientTerminal.dataset.phase==='error')clientPhase('ready','Ready to check your access code.');});
document.getElementById('client-close').addEventListener('click',()=>document.getElementById('client-dialog').close());
async function hydrateAndBoot(){
 try{const r=await fetch('/api/portfolio'); if(!r.ok)throw Error('Portfolio unavailable');const d=await r.json();state.shoots=makeShoots(d.photos);
 document.getElementById('studio-headline').textContent=d.settings.headline;
 const tagline=document.getElementById('studio-tagline'),taglineText=String(d.settings.tagline||'').trim();
 const oldTagline="Cinematic cosplay portraits, in character and beyond the frame.";
 tagline.textContent=taglineText.toLowerCase()===oldTagline.toLowerCase()?'':taglineText;
 tagline.hidden=!tagline.textContent;
 const oldAbout="I'm Yamada Yui, a cosplay photographer based in Malaysia. I enjoy translating the details, personality, and atmosphere of a character into a photograph.";
 const intro=String(d.settings.about||'').trim();
 const bio=document.createElement('p');bio.id='studio-about';bio.textContent=intro.replace(/[’]/g,"'")===oldAbout?"I’m Yamada Yui, a cosplay photographer based in Malaysia. I chase good light, dramatic angles, and the perfect frame (usually while crouching somewhere questionable).":intro;bio.className='client-description';tagline.after(bio);
 }catch(err){console.error(err);}
 if(!state.shoots.length){state.shoots=[{id:'empty',title:'Photo archive',subtitle:'No public photos yet',series:'',year:'',cosplayer:DEFAULT_HANDLE,role:'',location:'',photo:'',accent:'#c4b77c',accentRGB:[196,183,124],bgDark:'#111410',bgGlow:'#303a2b',lore:'Check back for new photographs.',iso:'',shutter:'',aperture:'',focal:'',lights:'',frames:[],props:[],palette:[],testimonials:[]}];}
 bootApp();
 refreshLikes(true);
 if(clientPreview){if(new URLSearchParams(location.search).get('gallery')===previewCode)openClient(previewCode);setTimeout(()=>document.getElementById('client-access').scrollIntoView({block:'start'}),700);return;}
 const code=new URLSearchParams(location.search).get('gallery');if(code){document.getElementById('client-code').value=code;openClient(code);setTimeout(()=>document.getElementById('client-access').scrollIntoView({block:'start'}),700);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hydrateAndBoot);
else hydrateAndBoot();

    // Smooth same-site departure from the concert FAQ. Modifier clicks,
    // keyboard focus and reduced-motion keep normal navigation semantics.
    document.querySelectorAll('.faq-concert-link a,#concert-toast-link').forEach(link=>link.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      if(event.isTrusted)window.yuiPlayPortfolioSuccess?.();
      if(!motionAllowed())return;
      event.preventDefault();const url=event.currentTarget.href;
      if(document.body.classList.contains('concert-departure'))return;
      document.body.classList.add('concert-departure');
      setTimeout(()=>location.assign(url),200);
    }));
    function syncSavedAppearance(){
      if(!appBooted)return;
      const mode=safeReadStorage(THEME_MODE_KEY);
      if([...THEME_MODE_ORDER,'cream','sage'].includes(mode))applyThemeMode(mode,true);
      const savedAccent=normalizeCuratedAccent(safeReadStorage('yuihhh_accent_v1'));
      state.accentOverride=typeof savedAccent==='string'&&/^#[0-9a-f]{6}$/i.test(savedAccent)?savedAccent:'AUTO';
      syncAccentButtons();applyAccent();
      state.calmMotion=systemReduce.matches||safeReadStorage('yuihhh_calm_motion_v1')===true;
      document.body.classList.toggle('calm-motion',state.calmMotion);
      const mt=document.getElementById('opt-motion-toggle');
      mt.textContent=state.calmMotion?'Calm Reduced':'Full Flowing';mt.classList.toggle('active',!state.calmMotion);
      updateMarqueeMotion();
      hapticEnabled=safeReadStorage(HAPTIC_KEY)!==false;hapticOption.checked=hapticEnabled;
      state.cursorOn=safeReadStorage('yuihhh_custom_cursor_v1')!==false;syncCursorOption();
      updateScrubTexts();refreshEdgeText();
    }
    window.addEventListener('pageshow',event=>{document.body.classList.remove('concert-departure');if(event.persisted)syncSavedAppearance();});

    window.addEventListener('storage',event=>{if([THEME_MODE_KEY,'yuihhh_accent_v1','yuihhh_calm_motion_v1',HAPTIC_KEY,'yuihhh_custom_cursor_v1'].includes(event.key))syncSavedAppearance();});
