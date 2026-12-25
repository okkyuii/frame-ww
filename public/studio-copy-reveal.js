/* Mirror Concerts' character/word optical reveal while preserving accessible Studio text. */
(()=>{
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>{try{return reduce.matches||localStorage.getItem('yuihhh_calm_motion_v1')==='true'||document.body.classList.contains('calm-motion')}catch{return reduce.matches}};
if(calm()||!('IntersectionObserver' in window))return;
const entries=[],seen=new WeakSet();
const graphemes=part=>typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(part)].map(x=>x.segment):Array.from(part);
const observer=new IntersectionObserver(records=>{for(const {target,isIntersecting} of records)if(isIntersecting){target.classList.add('studio-focus-active');observer.unobserve(target)}},{threshold:.12});
const selectors='.studio-main h1,.studio-main h2,.studio-main h3,.studio-hero p,.studio-section-head p,.studio-overview p,.studio-demo p,.studio-section-head>span';
function register(){
 for(const el of document.querySelectorAll(selectors)){
  if(seen.has(el)||el.closest('[hidden],dialog,form,button,a')||el.querySelector('button,input,textarea,select,a'))continue;
  const raw=el.textContent.trim();if(!raw)continue;seen.add(el);if(calm())continue;
  const title=el.matches('h1,h2,h3'),parts=el.textContent.split(/(\s+)/),totalWords=raw.split(/\s+/).length,totalLetters=graphemes(raw.replace(/\s+/g,'')).length;
  const delay=Math.min(36,530/Math.max(1,totalLetters-1));let wordIndex=0,letterIndex=0;
  // Only these static editorial nodes are transformed; the accent period stays crimson.
  const hasDot=el.id==='studio-title'&&raw.endsWith('.');
  const eyebrowDot=el.querySelector('.studio-dot')?.cloneNode(true);
  if(title){el.setAttribute('aria-label',raw);el.classList.add('studio-char-reveal');}el.classList.add('studio-lens-text');
  const fragment=document.createDocumentFragment();if(eyebrowDot){eyebrowDot.setAttribute('aria-hidden','true');fragment.append(eyebrowDot);}
  for(const part of parts){
   if(!part)continue;if(/^\s+$/.test(part)){fragment.append(document.createTextNode(part));continue;}
   const word=document.createElement('span'),ink=document.createElement('span');word.className='studio-focus-word';if(title)word.setAttribute('aria-hidden','true');ink.className='studio-focus-ink';
   word.style.setProperty('--word-strength',(2.5+6.5*(totalWords===1?1:wordIndex/(totalWords-1))).toFixed(2)+'px');
   word.style.setProperty('--focus-delay',Math.min(wordIndex++*74,580)+'ms');
   if(title){for(const letter of graphemes(part)){const char=document.createElement('span');char.className='studio-focus-char';if(hasDot&&letterIndex===totalLetters-1&&letter==='.')char.classList.add('studio-focus-accent');char.textContent=letter;char.style.setProperty('--char-delay',Math.round(letterIndex++*delay)+'ms');ink.append(char);}}
   else ink.textContent=part;
   word.append(ink);fragment.append(word);
  }
  el.replaceChildren(fragment);entries.push(el);observer.observe(el);
 }
 schedule();
}
let raf=0;
function refresh(){
 raf=0;const h=innerHeight||800,header=document.getElementById('site-header'),top=header?.getBoundingClientRect().bottom||0,edge=Math.min(120,h*.17),noMotion=calm();
 for(const el of entries){
  const r=el.getBoundingClientRect();if(r.bottom<top-45||r.top>h+45)continue;
  const t=Math.max(0,Math.min(1,Math.min(r.bottom-top,h-r.top)/edge)),level=(noMotion||el.matches(':focus-within')?0:(1-t)**2).toFixed(2);
  if(el.dataset.studioEdge!==level){el.dataset.studioEdge=level;el.style.setProperty('--edge-level',level);el.classList.toggle('studio-edge-defocus',Number(level)>0)}
 }
}
function schedule(){if(!raf)raf=requestAnimationFrame(refresh)}
register();const dashboard=document.getElementById('dashboard');if(dashboard)new MutationObserver(register).observe(dashboard,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});reduce.addEventListener?.('change',schedule);
})();
