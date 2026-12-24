// The optical renderer is Bilal Abdullah Gürşen's Liquid Glass UI, MIT.
// Vendored unchanged at upstream commit 38ed8b9b2792e80cc6878230f395318a9c1d4d61.
// Only this bridge belongs to yui.hhh. Existing HTML buttons retain their behavior.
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
  let enabled = null, scrolling=false, scrollTimer=0;
  host.dataset.glassEngine='pending';
  host.dataset.glassPaused='true';
  const optics = { tintColor: '#202522', saturation: 1.26, bendMode:'bezel', bendDepth:.55, refraction:1.2, dispersion:.12, rimShine:.85, borderColor:'#ffffff', borderAlpha:.24, cursorLight:false, pointerLight:false, shadow:.45 };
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
    if(!root)return;
    const active=!!engine && permitted;
    if (active === enabled) return;
    enabled = active;
    delete host.dataset.glassReady;
    if(!active) root.render(null);
    else root.render(<GlassLayer surface="clear" material="clear" tint={.10} blur={3} slack={{y:160,fixedWidth:true}} optics={optics} swell={false} pull={false} except="#floating-dock" />);
  };
  const watch = new MutationObserver(update);
  watch.observe(nav,{attributes:true,attributeFilter:['class']});
  watch.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  watch.observe(document.body,{attributes:true,attributeFilter:['class']});
  reduce.addEventListener('change',update);
  // Mark scroll state for the rest of the dock. Do not remove or remount the
  // glass canvas here: the upstream engine already handles scroll sampling.
  window.addEventListener('scroll',()=>{
    if(!scrolling){scrolling=true;nav.classList.add('is-scrolling');}
    clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{scrolling=false;nav.classList.remove('is-scrolling');},550);
  },{passive:true});
  update();
}
