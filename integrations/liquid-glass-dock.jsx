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
  // One renderer, only mounted while the dock is settled. The CSS surface
  // handles the transform-only transition and remains the WebGL fallback.
  let engine, root, initPending=false;
  let enabled = null, scrolling=false, scrollTimer=0;
  host.dataset.glassEngine='pending';
  host.dataset.glassPaused='true';
  const optics = { tintColor: '#182023', saturation: 1.15, refraction: 1.1, borderColor: '#ffffff', borderAlpha: .20 };
  const update = () => {
    const morphing = nav.classList.contains('is-morphing');
    const permitted = document.body.classList.contains('app-ready') && !scrolling && !morphing && !reduce.matches && !document.documentElement.classList.contains('calm-motion') && !document.body.classList.contains('calm-motion');
    if(permitted && engine===undefined && !initPending){
      initPending=true;const initialize=()=>{initPending=false;
        if(scrolling || nav.classList.contains('is-morphing') || reduce.matches || document.body.classList.contains('calm-motion'))return;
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
    else root.render(<GlassLayer surface="liquid" material="clear" tint={.22} blur={3} optics={optics} swell={false} pull={false} except="#floating-dock" />);
  };
  const watch = new MutationObserver(update);
  watch.observe(nav,{attributes:true,attributeFilter:['class']});
  watch.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  watch.observe(document.body,{attributes:true,attributeFilter:['class']});
  reduce.addEventListener('change',update);
  // DOM readback/refraction while a long mobile scroll is in flight is expensive.
  // Keep the optical CSS surface during movement and resume real WebGL after settling.
  window.addEventListener('scroll',()=>{
    if(!scrolling){scrolling=true;nav.classList.add('is-scrolling');update();}
    clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{scrolling=false;nav.classList.remove('is-scrolling');update();},250);
  },{passive:true});
  update();
}
