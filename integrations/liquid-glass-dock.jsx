// The optical renderer is Bilal Abdullah Gürşen's Liquid Glass UI, MIT.
// Vendored at upstream commit 38ed8b9b2792e80cc6878230f395318a9c1d4d61.
// Local opt-in sampling interval and measurement hook added in glass-layer.tsx.
// Existing HTML buttons retain their behavior.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { GlassLayer } from '../vendor/liquid-glass/glass-layer.tsx';
import { getGlassEngine } from '../vendor/liquid-glass/engine.ts';

const nav = document.getElementById('floating-dock');
const host = document.getElementById('dock-real-glass');
if (nav && host) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // One optical renderer persists across ordinary scrolling. A slightly
  // oversized vertical capture permits reuse as content travels underneath.
  // Only the shape morph temporarily suspends the renderer; the live CSS
  // backdrop is always present and independently responds to movement.
  let engine, root, initPending=false;
  let enabled = null, liveEnabled=null, clarityEnabled=null, samplingEnabled=null, scrolling=false, scrollTimer=0, overlapFrame=0;
  // The ticker moves independently of scroll. Cached WebGL snapshots can
  // retain older text even when the underlying CSS backdrop is current.
  // Keep live sampling scoped to the ticker intersecting the lens.
  const ticker=document.getElementById('marquee-section');
  const tickerWindow=ticker?.querySelector('.marquee-window');
  const compare=new URLSearchParams(location.search);
  const liveComparisonOff=compare.get('dock-live')==='off';
  const clearLook=compare.get('dock-look')!=='classic';
  nav.dataset.glassLook=clearLook?'clear':'classic';
  // Narrow calibration for desktop Chrome on the Mac where the blur
  // discrepancy was observed. Safari and mobile keep identical settings.
  const macDesktopChrome=/Macintosh/.test(navigator.userAgent) &&
    /Chrome\/[\d.]+/.test(navigator.userAgent) &&
    !/(Edg|EdgiOS|CriOS|FxiOS|OPR|Vivaldi)\//.test(navigator.userAgent);
  const desktopPointer=window.matchMedia('(min-width: 601px) and (hover:hover) and (pointer:fine)');
  const useChromeClarity=()=>clearLook && macDesktopChrome && desktopPointer.matches && compare.get('chrome-clarity')!=='off';
  const macSafari=/Macintosh/.test(navigator.userAgent) &&
    /AppleWebKit/.test(navigator.userAgent) && /Version\/[\d.]+/.test(navigator.userAgent) &&
    /Safari\//.test(navigator.userAgent) &&
    !/(Chrome|Chromium|CriOS|Edg|OPR|FxiOS)\//.test(navigator.userAgent);
  const useSafariSampling=()=>macSafari && desktopPointer.matches && compare.get('safari-sampling')!=='off';
  // Opt-in diagnostics only. No React state, layout reads, DOM attributes
  // or unbounded logging in the capture callback.
  const perf=compare.get('dock-perf')==='1'?{samples:[]}:null;
  if(perf)window.__yuiDockPerf=perf;
  const onBackdropCapture=perf?(durationMs,live)=>{
    perf.samples.push({at:performance.now(),durationMs,live});
    if(perf.samples.length>1200)perf.samples.splice(0,perf.samples.length-1200);
  }:undefined;
  const tickerBehindDock=()=>{
    if(liveComparisonOff || document.hidden || !tickerWindow || reduce.matches ||
       ticker.classList.contains('ticker-offscreen') || ticker.classList.contains('motion-offscreen') ||
       document.body.classList.contains('marquee-paused') || document.documentElement.classList.contains('marquee-paused') ||
       document.body.classList.contains('calm-motion') || document.documentElement.classList.contains('calm-motion'))return false;
    const row=ticker.querySelector('#marquee-row-1');
    if(!row)return false;
    const style=getComputedStyle(row);
    if(style.animationPlayState==='paused'||style.animationName==='none')return false;
    const a=host.getBoundingClientRect(),b=tickerWindow.getBoundingClientRect(),rim=12;
    return a.width>0 && a.height>0 && b.width>0 && b.height>0 &&
      a.left-rim<b.right && a.right+rim>b.left && a.top-rim<b.bottom && a.bottom+rim>b.top;
  };
  host.dataset.glassEngine='pending';
  host.dataset.glassPaused='true';
  const classicOptics = { tintColor: '#202522', saturation: 1.26, bendMode:'bezel', bendDepth:.55, refraction:1.2, dispersion:.12, rimShine:.85, borderColor:'#ffffff', borderAlpha:.24, cursorLight:false, pointerLight:false, shadow:.45 };
  const clearOptics = {...classicOptics,saturation:1.22,bendDepth:.68,refraction:1.65,dispersion:.16,zoom:1.025,
    clearBlur:.18,clearBlurEdge:1.6,frostMix:.24,frostEdge:.78,rimShine:.95,borderAlpha:.19,
    cursorLight:window.matchMedia('(hover:hover) and (pointer:fine)').matches};
  const chromeOptics={...clearOptics,clearBlur:.10,clearBlurEdge:1.25,frostMix:.15};
  const baseOptics=clearLook?clearOptics:classicOptics;
  const update = () => {
    const morphing = nav.classList.contains('is-morphing');
    const permitted = document.body.classList.contains('app-ready') && !morphing && !reduce.matches && !document.documentElement.classList.contains('calm-motion') && !document.body.classList.contains('calm-motion');
    if(permitted && engine===undefined && !initPending){
      initPending=true;const initialize=()=>{initPending=false;
        if(nav.classList.contains('is-morphing') || reduce.matches || document.body.classList.contains('calm-motion'))return;
        try{engine=getGlassEngine();}catch{engine=null;}
        host.dataset.glassEngine=engine?'webgl2':'css-fallback';
        if(engine)root=createRoot(host);update();
      };
      // Give the headline and initial photo first paint before compiling a shader.
      setTimeout(()=>{if('requestIdleCallback' in window)requestIdleCallback(initialize,{timeout:1500});else initialize();},900);
    }
    // Disable the optical overlay synchronously, not after React cleanup.
    // The independent CSS shell stays underneath even if a canvas is blank.
    host.dataset.glassPaused=permitted && engine && root ? 'false' : 'true';
    const active=!!engine && !!root && permitted;
    const live=active && tickerBehindDock();
    const clarity=useChromeClarity();
    const sampling=useSafariSampling();
    if(sampling)nav.dataset.safariSampling="limited";
    else if("safariSampling" in nav.dataset)delete nav.dataset.safariSampling;
    if(clarity)nav.dataset.chromeClarity='on';
    else if('chromeClarity' in nav.dataset)delete nav.dataset.chromeClarity;
    if(host.dataset.glassLive!==String(live))host.dataset.glassLive=String(live);
    if(!root)return;
    if(active === enabled && live === liveEnabled && clarity===clarityEnabled && sampling===samplingEnabled)return;
    enabled=active;liveEnabled=live;clarityEnabled=clarity;samplingEnabled=sampling;
    delete host.dataset.glassReady;
    if(!active) root.render(null);
    else root.render(<GlassLayer surface="clear" material="clear" tint={clearLook?.055:.10} blur={clarity?1.1:clearLook?1.5:3} live={live} liveSampleIntervalMs={sampling?32:12} onBackdropCapture={onBackdropCapture} slack={{y:160,fixedWidth:true}} optics={clarity?chromeOptics:baseOptics} swell={false} pull={false} except="#floating-dock" />);
  };
  const scheduleOverlap=()=>{
    if(!overlapFrame)overlapFrame=requestAnimationFrame(()=>{overlapFrame=0;update();});
  };
  const watch = new MutationObserver(update);
  watch.observe(nav,{attributes:true,attributeFilter:['class']});
  watch.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  watch.observe(document.body,{attributes:true,attributeFilter:['class']});
  reduce.addEventListener('change',update);
  if(ticker)watch.observe(ticker,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',scheduleOverlap,{passive:true});
  desktopPointer.addEventListener('change',scheduleOverlap);
  document.addEventListener('visibilitychange',update);
  if('ResizeObserver' in window && tickerWindow){
    const sizes=new ResizeObserver(scheduleOverlap);
    sizes.observe(tickerWindow);sizes.observe(host);
  }
  if('IntersectionObserver' in window && tickerWindow){
    const visibility=new IntersectionObserver(scheduleOverlap);
    visibility.observe(tickerWindow);
  }
  // Mark scroll state for the rest of the dock. Do not remove or remount the
  // glass canvas here: the upstream engine already handles scroll sampling.
  window.addEventListener('scroll',()=>{
    if(!scrolling){scrolling=true;nav.classList.add('is-scrolling');}
    scheduleOverlap();
    clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{scrolling=false;nav.classList.remove('is-scrolling');},550);
  },{passive:true});
  update();
}
