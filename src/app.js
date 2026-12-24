const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fallback={settings:{headline:'Characters,\nbrought to life.',tagline:'Cinematic cosplay portraits, in character and beyond the frame.',about:"I'm Yamada Yui, a cosplay photographer based in Malaysia. I enjoy translating the details, personality, and atmosphere of a character into a photograph.",contact:''},photos:[]};let data=fallback,filter='All',frame=0,viewerList=[],viewerIndex=0;
const theme=$('#theme');let mode=localStorage.getItem('theme')||'auto';function applyTheme(){document.documentElement.dataset.theme=mode==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):mode;theme.querySelector('.nav-icon').textContent=mode==='light'?'☀':mode==='dark'?'☾':'◐';theme.title='Theme: '+mode;theme.setAttribute('aria-label','Theme: '+mode+'. Change theme')}applyTheme();theme.onclick=()=>{mode=['light','auto','dark'][(['light','auto','dark'].indexOf(mode)+1)%3];localStorage.setItem('theme',mode);applyTheme()};matchMedia('(prefers-color-scheme:dark)').addEventListener('change',applyTheme);
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2000)}
const characterLabels={'yui-3377':'Crimson & Silver','yui-3375':'Crimson & Silver','yui-3441':'Rose Kingdom','yui-3291':'Shinobu Kocho','yui-3244':'Cipher','yui-3166':'Houshou Marine','yui-3353':'Golden hour','yui-3271':'Framed in detail'};
function shootName(p){return characterLabels[p.id]||p.title}
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const motionEnabled=()=>!motionPreference.matches;
function revealText(el,delay=0){if(!motionEnabled()||!el.animate)return;el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],{duration:760,delay,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});}
let heroRequest=0,stageRequest=0,viewerRequest=0,firstHero=true;
function animatePhoto(el,p,which){
 const token=which==='stage'?++stageRequest:++viewerRequest;
 const pending=new Image();pending.src=p.src;
 const show=()=>{if(token!==(which==='stage'?stageRequest:viewerRequest))return;el.src=p.src;el.alt=p.title;
 if(motionEnabled()&&el.animate){el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.2,transform:'translateY(16px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:720,easing:'cubic-bezier(.16,1,.3,1)'})}};
 if(!el.getAttribute('src')){el.src=p.src;el.alt=p.title}
 if(pending.decode)pending.decode().then(show,show);else if(pending.complete)show();else pending.onload=show;
}
const cardObserver=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('card-visible');cardObserver.unobserve(e.target)}})},{threshold:.10});

function swapHero(p){
 const host=$('#hero-photo'),url=p.src;
 if(host.dataset.src===url)return;host.dataset.src=url;const request=++heroRequest;
 const fresh=new Image();fresh.alt=p.title;fresh.className='hero-frame';fresh.src=url;
 function display(){if(request!==heroRequest)return;const old=host.querySelector('.hero-frame.current');host.querySelectorAll('.hero-frame:not(.current)').forEach(n=>n.remove());host.append(fresh);if(old){old.classList.remove('current');old.classList.add('leaving');old.setAttribute('aria-hidden','true');setTimeout(()=>old.remove(),900)}requestAnimationFrame(()=>requestAnimationFrame(()=>fresh.classList.add('current')))}
 if(fresh.decode)fresh.decode().then(display,display);else if(fresh.complete)display();else fresh.onload=display;
}
function animateStage(p){const img=$('#stage-img');if(img.getAttribute('src')===p.src)return;animatePhoto(img,p,'stage')}
function showHero(){const list=data.photos;if(!list.length)return;const p=list[frame%list.length];swapHero(p);$('#frame-title').textContent=shootName(p);$('#hero-category').textContent=p.category||'Character photography';revealText($('#frame-title'),firstHero?220:0);revealText($('#hero-category'),firstHero?390:120);if(firstHero){revealText($('.hero-intro'),70);revealText($('.hero-bottom'),290);firstHero=false}$('#hero-collection').textContent=p.title;const count=String(frame+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');$('#frame-no').textContent=count;$('#stage-count').textContent=count;animateStage(p);$('#stage-caption').textContent=shootName(p)+' / '+p.title;$('#stage-list').querySelectorAll('button').forEach(b=>{const active=b.dataset.shoot===shootName(p);b.classList.toggle('is-current',active);b.setAttribute('aria-pressed',String(active))})}
function buildStage(){const el=$('#stage-list'),groups=new Map();data.photos.forEach((p,i)=>{const name=shootName(p);if(!groups.has(name))groups.set(name,{name,index:i,count:0,src:p.src});groups.get(name).count++});el.innerHTML=[...groups.values()].map(g=>'<button data-frame="'+g.index+'" data-shoot="'+esc(g.name)+'"><img src="'+esc(g.src)+'" alt="" loading="lazy"><strong>'+esc(g.name)+'</strong><span>'+g.count+' '+(g.count===1?'FRAME':'FRAMES')+'</span></button>').join('');el.querySelectorAll('button').forEach(b=>b.onclick=()=>{frame=Number(b.dataset.frame);showHero()});$('#viewHero').disabled=!data.photos.length;$('#stage-image').disabled=!data.photos.length}
function moveHero(d){if(!data.photos.length)return;frame=(frame+d+data.photos.length)%data.photos.length;showHero()}$('#prevHero').onclick=()=>moveHero(-1);$('#nextHero').onclick=()=>moveHero(1);$('#stage-prev').onclick=()=>moveHero(-1);$('#stage-next').onclick=()=>moveHero(1);$('#viewHero').onclick=$('#stage-image').onclick=()=>{if(data.photos.length)openViewer(data.photos,frame)};
function cards(list,target){target.innerHTML=list.length?list.map((p,i)=>'<button class="photo-card'+(p.orientation==='landscape'?' landscape':'')+'" data-index="'+i+'" style="animation-delay:'+Math.min(i*65,400)+'ms"><div class="photo"><img src="'+esc(p.src)+'" alt="'+esc(p.title)+'" loading="lazy"><span class="open">↗</span></div><div class="photo-info"><div><strong>'+esc(target.id==='gallery'?shootName(p):p.title)+'</strong>'+(p.credit?'<small>'+esc(p.credit)+'</small>':'')+'</div><span>'+esc(p.category||'Gallery')+'</span></div></button>').join(''):'<p>No photos in this collection yet.</p>';target.querySelectorAll('.photo-card').forEach((b,i)=>{b.onclick=()=>openViewer(list,i);b.style.setProperty('--card-delay',String((i%3)*95)+'ms');b.classList.add('card-reveal');cardObserver.observe(b);b.addEventListener('focus',()=>b.classList.add('card-visible'));const img=b.querySelector('img');const fit=()=>{if(img.naturalWidth&&img.naturalHeight){b.querySelector('.photo').style.aspectRatio=img.naturalWidth+'/'+img.naturalHeight;b.classList.toggle('landscape',img.naturalWidth>img.naturalHeight)}};img.addEventListener('load',fit,{once:true});if(img.complete)fit()})}
function render(){const cats=['All',...new Set(data.photos.map(p=>p.category).filter(Boolean))];$('#filters').innerHTML=cats.map(c=>'<button class="'+(c===filter?'selected':'')+'" data-cat="'+esc(c)+'">'+esc(c)+'</button>').join('');$('#filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{filter=b.dataset.cat;render()});const list=data.photos.filter(p=>filter==='All'||p.category===filter);$('#count').textContent=String(list.length).padStart(2,'0')+' FRAMES';cards(list,$('#gallery'))}
function openViewer(list,i){viewerList=list;viewerIndex=i;updateViewer();$('#viewer').showModal()}function updateViewer(){const p=viewerList[viewerIndex];animatePhoto($('#viewer-img'),p,'viewer');$('#viewer-title').textContent=p.title;$('#viewerCount').textContent=(viewerIndex+1)+' / '+viewerList.length;$('#favorite').textContent=localStorage.getItem('fav-'+p.id)?'♥':'♡'}function step(d){viewerIndex=(viewerIndex+d+viewerList.length)%viewerList.length;updateViewer()}$('#viewerPrev').onclick=()=>step(-1);$('#viewerNext').onclick=()=>step(1);$('#closeViewer').onclick=()=>$('#viewer').close();$('#viewer').addEventListener('click',e=>{if(e.target===$('#viewer'))$('#viewer').close()});document.addEventListener('keydown',e=>{if($('#viewer').open){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}});$('#favorite').onclick=()=>{const k='fav-'+viewerList[viewerIndex].id;if(localStorage.getItem(k))localStorage.removeItem(k);else localStorage.setItem(k,'yes');updateViewer();notify('Favorites saved on this device')};
async function openClient(code){$('#clientFeedback').textContent='Opening collection…';try{const r=await fetch('/api/client?code='+encodeURIComponent(code));const g=await r.json();if(!r.ok)throw new Error(g.error);$('#clientFeedback').textContent=g.title+' · '+g.photos.length+' photographs';const el=$('#clientGallery');el.hidden=false;cards(g.photos,el)}catch(e){$('#clientGallery').hidden=true;$('#clientGallery').replaceChildren();$('#clientFeedback').textContent=e.message||'Gallery not found.'}}$('#clientForm').onsubmit=e=>{e.preventDefault();openClient($('#code').value.trim())};
const shared=new URLSearchParams(location.search).get('gallery');if(shared){$('#code').value=shared;openClient(shared);setTimeout(()=>$('#clients').scrollIntoView(),200)}
$('#year').textContent=new Date().getFullYear();const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.05});document.querySelectorAll('.section').forEach(s=>{s.classList.add('reveal');io.observe(s);s.addEventListener('focusin',()=>s.classList.add('visible'))});// Collapse into the current section's single control on downward scrolling.
const dock=$('.dock'),dockTabs=$('#dock-tabs'),dockToggle=$('#dock-toggle');
const dockLinks=[...dockTabs.querySelectorAll('a')];
let collapsed=false,lastY=Math.max(0,scrollY),travel=0,scrollFrame=0,manualOpen=false;
function setDock(next){
 if(next===collapsed)return;
 if(next){dockToggle.removeAttribute("aria-hidden");dockToggle.tabIndex=0;if(dockTabs.contains(document.activeElement))dockToggle.focus({preventScroll:true})}
 if(!next&&document.activeElement===dockToggle){dockTabs.inert=false;(dockTabs.querySelector('.active')||dockLinks[0]).focus({preventScroll:true})}
 collapsed=next;dock.classList.toggle('collapsed',next);dockTabs.inert=next;
 dockToggle.tabIndex=next?0:-1;if(!next)dockToggle.setAttribute("aria-hidden","true");dockToggle.setAttribute('aria-expanded',String(!next));
}
function updateDockSection(){
 const pos=Math.max(0,scrollY)+innerHeight*.32;
 let active=dockLinks[0];
 for(const a of dockLinks.slice(1)){const section=document.querySelector(a.hash);if(section&&section.getBoundingClientRect().top+scrollY<=pos)active=a}
 dockLinks.forEach(a=>{const current=a===active;a.classList.toggle('active',current);if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 $('#dock-current').textContent=active.querySelector('.nav-icon').textContent;
 $('#dock-current-label').textContent=active.lastElementChild.textContent;
 dockToggle.setAttribute('aria-label','Expand navigation — '+active.lastElementChild.textContent);
}
function onDockScroll(){
 scrollFrame=0;const progress=Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight||1)));document.documentElement.style.setProperty('--scroll-progress',progress);const y=Math.max(0,scrollY),delta=y-lastY;updateDockSection();
 if(y<64){manualOpen=false;travel=0;setDock(false)}
 else if(Math.abs(delta)>1){
  travel=Math.sign(delta)===Math.sign(travel)?travel+delta:delta;
  if(travel>24){manualOpen=false;setDock(true)}
  else if(travel< -32){manualOpen=false;setDock(false)}
 }lastY=y;
}
addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(onDockScroll)},{passive:true});
addEventListener('resize',updateDockSection,{passive:true});
dockToggle.addEventListener('click',()=>{manualOpen=true;travel=0;setDock(false)});
dock.addEventListener('keydown',e=>{if(e.key==='Escape'&&scrollY>=64){e.preventDefault();setDock(true)}});
document.addEventListener('click',e=>{if(manualOpen&&!dock.contains(e.target)&&scrollY>=64){manualOpen=false;setDock(true)}});
updateDockSection();
fetch('/api/portfolio').then(r=>r.json()).then(d=>{data=d;$('#headline').innerText=d.settings.headline;$('#tagline').textContent=d.settings.tagline;$('#about-text').textContent=d.settings.about;render();buildStage();showHero();if(d.photos.length)$('#about-image').style.backgroundImage='url("'+d.photos[d.photos.length-1].src+'")'}).catch(()=>{render();notify('Portfolio is temporarily unavailable')});

$('#inquiryForm').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button');b.disabled=true;try{const r=await fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});const d=await r.json();if(!r.ok)throw new Error(d.error);$('#inquiryFeedback').textContent='Your inquiry has been received.';f.reset()}catch(e){$('#inquiryFeedback').textContent=e.message}finally{b.disabled=false}};
