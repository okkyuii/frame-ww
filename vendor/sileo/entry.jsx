import React from 'react';
import {createRoot} from 'react-dom/client';
import {sileo, Toaster} from 'sileo';

const host = document.getElementById('sileo-toast-root');
if (host) {
  const root = createRoot(host);
  root.render(<Toaster position="bottom-right" theme="light" offset={{top:'var(--yui-sileo-top, calc(72px + env(safe-area-inset-top, 0px)))',bottom:'calc(var(--yui-sileo-bottom, 80px) + env(safe-area-inset-bottom, 0px))',right:'max(var(--yui-sileo-right, 20px), env(safe-area-inset-right, 0px))'}}/>);
  const phoneLayout=()=>matchMedia('(max-width: 600px), (max-height: 500px) and (any-pointer: coarse)').matches;
  const updateTopInset=()=>{
    if(!phoneLayout())return;
    const header=document.getElementById('site-header');
    if(header){document.documentElement.style.setProperty('--yui-sileo-top', Math.max(0,Math.ceil(header.getBoundingClientRect().bottom)+8)+'px');}
  };
  window.addEventListener('resize',updateTopInset,{passive:true});
  let currentId = null, sequence = 0;
  window.yuiDismissSileoConcert = () => { if (currentId) { sileo.dismiss(currentId);currentId=null; } };
  window.yuiSileoConcert = () => {
    updateTopInset();
    if (window.innerWidth < 320 || matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.body.classList.contains('calm-motion') || document.documentElement.classList.contains('calm-motion')) return false;
    try {
      currentId = sileo.action({
        id: 'concert-portfolio-'+(++sequence),
        position: phoneLayout() ? 'top-center' : 'bottom-right',
        title: 'Concert portfolio',
        description: 'Explore the live music photography collection.',
        fill: 'var(--yui-sileo-fill, var(--bg-surface, #181b18))',
        duration: 7000,
        roundness: 16,
        autopilot: {expand: 100, collapse: 7000},
        button: {
          title: 'View portfolio',
          onClick: () => {
            window.yuiDismissSileoConcert();
            document.body.classList.add('concert-departure');
            setTimeout(() => location.assign('/concerts.html'), 200);
          }
        }
      });
      return true;
    } catch { return false; }
  };
  host.addEventListener('keydown', event => {
    if (event.key === 'Escape' && currentId) { event.preventDefault(); window.yuiDismissSileoConcert(); }
  });
  window.addEventListener('pageshow', event => { if (event.persisted && currentId) sileo.dismiss(currentId); });
}
