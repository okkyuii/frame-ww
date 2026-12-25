/* Rotates only already-public bundled cosplay photographs; never reads Studio/private data. */
(() => {
 const host=document.querySelector('[data-studio-slideshow]'),counter=document.getElementById('studio-cover-counter');
 if(!host||!counter)return;
 const pictures=['YUI_3377.webp','YUI_3441.webp','YUI_3353.webp','YUI_3291.webp','YUI_3271.webp','YUI_3244.webp','YUI_3166-revised.webp','YUI_3375.webp'].map(n=>'/photos/'+n);
 // Subject-centered crop positions, reviewed against the actual 1.55:1 cover.
 const cropY=[50,30,43,30,59,30,25,30];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let current=host.querySelector('img'),index=0,timer=0,finishTimer=0,generation=0,incoming=null,visible=false,paused=false;
 const canRotate=()=>visible&&!document.hidden&&!paused&&!reduce.matches&&!document.body.classList.contains('calm-motion')&&!document.documentElement.classList.contains('calm-motion');
 function stop(){clearTimeout(timer);timer=0;clearTimeout(finishTimer);finishTimer=0;generation++;if(incoming){incoming.remove();incoming=null;}}
 function schedule(){clearTimeout(timer);timer=0;if(canRotate())timer=setTimeout(advance,5000);}
 async function advance(){
  timer=0;if(!canRotate())return;
  const ticket=++generation,next=(index+1)%pictures.length;
  const image=new Image();image.alt='';image.setAttribute('aria-hidden','true');image.draggable=false;
  image.className='studio-incoming';image.style.objectPosition='center '+cropY[next]+'%';image.src=pictures[next];
  try{await image.decode()}catch{if(ticket===generation)schedule();return;}
  if(ticket!==generation||!canRotate())return;
  incoming=image;host.insertBefore(image,host.querySelector('div'));
  requestAnimationFrame(()=>{if(ticket!==generation||!incoming)return;void image.offsetWidth;image.classList.add('is-arriving');});
  finishTimer=setTimeout(()=>{
   if(ticket!==generation||!incoming)return;
   current.remove();current=image;incoming=null;current.className='';current.removeAttribute('aria-hidden');current.alt='Cosplay portfolio photograph';index=next;counter.textContent=String(index+1).padStart(2,'0');finishTimer=0;schedule();
  },600);
 }
 function refresh(){stop();schedule();}
 counter.addEventListener('click',()=>{paused=!paused;counter.setAttribute('aria-pressed',String(paused));counter.setAttribute('aria-label',paused?'Resume archive slideshow':'Pause archive slideshow');counter.title=paused?'Resume slideshow':'Pause slideshow';refresh();});
 const io=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting===true;refresh();},{threshold:.12});io.observe(host);
 const mo=new MutationObserver(refresh);mo.observe(document.body,{attributes:true,attributeFilter:['class']});mo.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 reduce.addEventListener?.('change',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener('pagehide',stop);window.addEventListener('pageshow',refresh);
})();
