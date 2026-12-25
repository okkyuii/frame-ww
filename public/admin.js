const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const settings=$('#settings'),gallerySelect=$('#gallerySelect'),nav=$('.studio-nav');let settingsDirty=false,toastTimer,activeAction=false,navFrame=0,preferredNav=null;
async function api(path,opts={}){const r=await fetch(path,opts);let d;try{d=await r.json()}catch{throw Error('Unable to read the server response. Please try again.')}if(!r.ok)throw new Error(d.error||'Request failed');return d}
function msg(t,tone='success',persistent=false){const box=$('#message');clearTimeout(toastTimer);box.textContent=t;box.dataset.tone=tone;box.classList.remove('studio-toast-dismiss');if(!persistent&&tone==='success')toastTimer=setTimeout(()=>box.classList.add('studio-toast-dismiss'),4200);}
const readPref=key=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
const writePref=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const THEME='frameww_theme_mode_v1',ACCENT='yuihhh_accent_v1',MOTION='yuihhh_calm_motion_v1',HAPTIC='yuihhh_haptics_v1';
const themeNames={auto:'sage',light:'paper',dark:'dark',cream:'cream',sage:'sage'},themeColors={sage:'#d8dbd4',paper:'#f4f2ee',dark:'#0d0f0c',cream:'#ece7da'},detents=['light','auto','dark'],systemReduce=matchMedia('(prefers-reduced-motion: reduce)');
let calmMotion=systemReduce.matches||readPref(MOTION)===true;
function setStudioTheme(mode){
 if(!Object.hasOwn(themeNames,mode))mode='auto';const theme=mode==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':themeNames[mode],detent=mode;document.body.dataset.themeChoice=mode;
 document.body.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=themeColors[theme];$('#theme-detent-thumb').style.transform='translate3d('+Math.max(0,detents.indexOf(detent))*100+'%,0,0)';
 document.querySelectorAll('#theme-detent-track [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===detent)));
 document.querySelectorAll('#theme-swatches [data-theme-pick]').forEach(b=>{const active=b.dataset.themePick===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});writePref(THEME,mode);
}
const normalizeCuratedAccent=value=>({"#ff5a2d": "#d94832", "#b39bd5": "#a89bd3", "#d6b66a": "#d4b56a", "#c4b77c": "#d4b56a"})[String(value).toLowerCase()]||value;
function setStudioAccent(value){
 value=normalizeCuratedAccent(value);
 if(value!=='AUTO'&&!/^#[0-9a-f]{6}$/i.test(value))value='AUTO';writePref(ACCENT,value);
 const automatic=readPref('yuihhh_auto_accent_v1');const hex=value==='AUTO'?(/^#[0-9a-f]{6}$/i.test(automatic||'')?automatic:'#d94832'):value,rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 document.documentElement.style.setProperty('--accent',hex);document.documentElement.style.setProperty('--accent-rgb',rgb.join(', '));
 const lum=rgb.map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;});
 document.documentElement.style.setProperty('--accent-ink',lum[0]*.2126+lum[1]*.7152+lum[2]*.0722>.179?'#111310':'#f4f6f2');
 document.querySelectorAll('#accent-swatches [data-accent]').forEach(b=>{const on=b.dataset.accent===value;b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on&&b.classList.contains('choice-btn'));});
}
function syncStudioMotion(){document.body.classList.toggle('calm-motion',calmMotion);$('#opt-motion-toggle').textContent=calmMotion?'Calm Reduced':'Full Flowing';$('#opt-motion-toggle').classList.toggle('active',!calmMotion);}
function syncStudioAppearance(){setStudioTheme(readPref(THEME)||'auto');setStudioAccent(readPref(ACCENT)||'AUTO');calmMotion=systemReduce.matches||readPref(MOTION)===true;syncStudioMotion();$('#opt-haptic-toggle').checked=readPref(HAPTIC)!==false;}
syncStudioAppearance();
document.querySelectorAll('#theme-detent-track [data-mode]').forEach(b=>b.addEventListener('click',()=>setStudioTheme(b.dataset.mode)));
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if((readPref(THEME)||'auto')==='auto')setStudioTheme('auto');});
document.querySelectorAll('#theme-swatches [data-theme-pick]').forEach(b=>b.addEventListener('click',()=>setStudioTheme({sage:'sage',cream:'cream'}[b.dataset.themePick])));
document.querySelectorAll('#accent-swatches [data-accent]').forEach(b=>b.addEventListener('click',()=>setStudioAccent(b.dataset.accent)));
$('#opt-motion-toggle').addEventListener('click',()=>{writePref(MOTION,!calmMotion);calmMotion=systemReduce.matches||readPref(MOTION)===true;syncStudioMotion();});
$('#opt-haptic-toggle').addEventListener('change',e=>writePref(HAPTIC,e.target.checked));
systemReduce.addEventListener?.('change',()=>{calmMotion=systemReduce.matches||readPref(MOTION)===true;syncStudioMotion();});
window.addEventListener('pageshow',syncStudioAppearance);
window.addEventListener('storage',e=>{if([THEME,ACCENT,MOTION,HAPTIC,'yuihhh_auto_accent_v1'].includes(e.key))syncStudioAppearance()});
const appearanceOpener=$('#btn-open-customize'),appearanceDrawer=$('#customize-drawer'),appearanceBackdrop=$('#customize-backdrop');
function openAppearance(){document.documentElement.classList.add('customize-open');appearanceOpener.setAttribute('aria-expanded','true');appearanceDrawer.inert=false;appearanceDrawer.classList.remove('translate-x-full');appearanceBackdrop.classList.remove('opacity-0','invisible');$('#btn-close-customize').focus({preventScroll:true});}
function closeAppearance(){if(appearanceDrawer.inert)return;document.documentElement.classList.remove('customize-open');appearanceOpener.setAttribute('aria-expanded','false');appearanceDrawer.inert=true;appearanceDrawer.classList.add('translate-x-full');appearanceBackdrop.classList.add('opacity-0','invisible');appearanceOpener.focus({preventScroll:true});}
appearanceOpener.addEventListener('click',openAppearance);$('#btn-close-customize').addEventListener('click',closeAppearance);appearanceBackdrop.addEventListener('click',closeAppearance);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAppearance()});
appearanceDrawer.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const controls=[...appearanceDrawer.querySelectorAll('button,input')].filter(el=>!el.disabled&&el.getClientRects().length),first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
$('#haptic-support').textContent=typeof navigator.vibrate==='function'?'A light pulse on supported touch controls.':'Your browser may only support native switch feedback.';
document.addEventListener('click',e=>{if(!$('#opt-haptic-toggle').checked||typeof navigator.vibrate!=='function'||!e.isTrusted||e.detail===0)return;if(e.pointerType&&!['touch','pen'].includes(e.pointerType))return;if(!e.pointerType&&!matchMedia('(pointer:coarse)').matches)return;const control=e.target.closest?.('button,a');if(!control||control.disabled||control.getAttribute('aria-hidden')==='true')return;try{navigator.vibrate(12)}catch{}},{capture:true,passive:true});
function setDirty(dirty){settingsDirty=dirty;const note=$('#settings-dirty');note.dataset.dirty=String(dirty);note.textContent=dirty?'Unsaved changes · save when ready.':'';}
settings.addEventListener('input',()=>setDirty(true));
function updateCount(selector,value){const el=$(selector),text=String(value).padStart(2,'0');if(el.textContent!==text){el.textContent=text;el.classList.remove('studio-count-changed');requestAnimationFrame(()=>el.classList.add('studio-count-changed'));}}
function positionNav(){
 if(navFrame)return;
 navFrame=requestAnimationFrame(()=>{
  navFrame=0;if($('#dashboard').hidden)return;
  const links=[...nav.querySelectorAll('a')];if(!links.length)return;
  const navRect=nav.getBoundingClientRect();
  const probe=Math.min(innerHeight-1,Math.max(125,Math.min(Math.max(navRect.bottom,0),innerHeight*.45)+Math.min(90,innerHeight*.08)));
  let active=links[0],best=-Infinity;
  for(const link of links){
   const section=document.getElementById(link.hash.slice(1));if(!section)continue;
   const top=section.getBoundingClientRect().top;
   if(top<=probe&&(top>best+1||(Math.abs(top-best)<=1&&link===preferredNav))){active=link;best=top;}
  }
  if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)active=links.at(-1);
  links.forEach(link=>{if(link===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  const r=active.getBoundingClientRect();
  const inset=5,innerWidth=Math.max(0,navRect.width-2*inset);
  const width=Math.min(r.width,innerWidth),x=Math.max(inset,Math.min(navRect.width-inset-width,r.left-navRect.left));
  nav.style.setProperty('--nav-x',`${x}px`);
  nav.style.setProperty('--nav-width',`${width}px`);
  nav.style.setProperty('--nav-ready','1');
 });
}
window.addEventListener('scroll',positionNav,{passive:true});window.addEventListener('resize',positionNav,{passive:true});
if('ResizeObserver' in window){const studioLayoutObserver=new ResizeObserver(positionNav);studioLayoutObserver.observe($('#dashboard'));studioLayoutObserver.observe(nav);}
function scrollStudioSection(target,instant=false){
 const stickyTop=parseFloat(getComputedStyle(nav).top)||0;
 const headerBottom=document.getElementById('site-header')?.getBoundingClientRect().bottom||0;
 const clearance=Math.max(stickyTop,headerBottom)+nav.getBoundingClientRect().height+28;
 const top=Math.max(0,target.getBoundingClientRect().top+window.scrollY-clearance);
 window.scrollTo({top,behavior:instant||calmMotion?'instant':'smooth'});
}
nav.addEventListener('click',e=>{const link=e.target.closest('a');if(link){const target=document.getElementById(link.hash.slice(1));if(target){e.preventDefault();preferredNav=link;history.replaceState(null,'',link.hash);scrollStudioSection(target);}}});
function enterStudio(){positionNav();if(!('IntersectionObserver' in window)||calmMotion)return;const observer=new IntersectionObserver(entries=>{entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('studio-enter');observer.unobserve(target);}})},{threshold:.08});document.querySelectorAll('.studio-overview>div,.studio-panel').forEach((el,i)=>{if(i<3)el.style.setProperty('--entry-delay',`${i*45}ms`);observer.observe(el);});}
async function init(){let a=await api('/api/session');$('#auth').setAttribute('aria-busy','false');if(!a.admin){$('#auth').innerHTML='<p>'+esc(a.signedIn?'This account is not authorized as the studio owner.':'Sign in with your authorized owner account to manage your photography.')+'</p><a class="key orange-key" href="'+esc(a.signIn)+'" target="_top">'+esc(a.authProvider==='github'?'SIGN IN WITH GITHUB':a.local?'SIGN IN WITH GOOGLE':'SIGN IN WITH CHATGPT')+'</a><p>'+esc(a.authProvider==='github'?'Use the authorized studio owner GitHub account.':a.local?'Use the authorized studio owner Google account.':'Use the authorized ChatGPT account; Google sign-in depends on your ChatGPT account login method.')+'</p>';return}$('#auth').innerHTML='<p>Signed in as '+esc(a.email)+'</p><a href="'+esc(a.signOut)+'" target="_top">Sign out</a>';$('#dashboard').hidden=false;enterStudio();await refresh(true);}
const DEFAULT_CATEGORIES=["Honkai: Star Rail", "Project SEKAI", "Uma Musume", "Gachiakuta", "Demon Slayer: Kimetsu no Yaiba", "Hololive", "Original concept", "Series not specified"];
const LEGACY_CATEGORIES=new Set(["cosplay portraits", "cinematic", "convention", "detail shots", "group cosplay"]);
const KNOWN_SERIES={"yui-3353": "Gachiakuta", "yui-3441": "Uma Musume", "yui-3377": "Honkai: Star Rail", "yui-3375": "Honkai: Star Rail", "yui-3271": "Honkai: Star Rail", "84a260a6-8bd3-4c1b-a8b8-57fff0654f2d": "Project SEKAI", "yui-3291": "Demon Slayer: Kimetsu no Yaiba", "yui-3244": "Honkai: Star Rail", "yui-3166": "Hololive"};
const NEW_SERIES='__new_series__';
const isLegacyCategory=value=>LEGACY_CATEGORIES.has(String(value||'').trim().toLowerCase());
function syncCustomSeries(prefix){
 const select=$('#'+prefix+'-category'),input=$('#'+prefix+'-custom-series'),wrap=$('#'+prefix+'-custom-series-wrap'),custom=select.value===NEW_SERIES;
 wrap.hidden=!custom;input.disabled=!custom||select.disabled;input.required=custom;
}
function selectedSeries(prefix){
 const select=$('#'+prefix+'-category');return (select.value===NEW_SERIES?$('#'+prefix+'-custom-series').value:select.value).trim();
}
const normalizeSeries=value=>typeof value==='string'&&value.trim().toLowerCase()==='hololive'?'Hololive':value;
function refreshCategoryDropdowns(photos){
 const known=[...new Set([...DEFAULT_CATEGORIES,...photos.map(p=>isLegacyCategory(p.category)?KNOWN_SERIES[p.id]:normalizeSeries(p.category)).filter(v=>typeof v==='string'&&v.trim()&&v!==NEW_SERIES)])];
 const old=[...new Set(photos.map(p=>p.category).filter(v=>typeof v==='string'&&isLegacyCategory(v)))];
 for(const prefix of ['photo','edit-photo']){
  const select=$('#'+prefix+'-category'),selected=select.value;
  const placeholder=new Option('Choose a series','');placeholder.disabled=true;
  const entries=known.map(value=>new Option(value,value));
  if(prefix==='edit-photo'&&old.length){const legacy=document.createElement('optgroup');legacy.label='Existing legacy categories';old.forEach(value=>legacy.append(new Option(value,value)));entries.push(legacy);}
  select.replaceChildren(placeholder,...entries,new Option('Add another series…',NEW_SERIES));
  select.value=[...select.options].some(o=>o.value===selected)?selected:'';
  syncCustomSeries(prefix);
 }
}
for(const prefix of ['photo','edit-photo'])$('#'+prefix+'-category').addEventListener('change',()=>syncCustomSeries(prefix));
async function refresh(syncSettings=false){const d=await api('/api/admin');refreshCategoryDropdowns(d.photos);updateCount('#public-count',d.photos.filter(p=>!p.gallery).length);updateCount('#gallery-count',d.galleries.length);updateCount('#inquiry-count',d.inquiries.length);
if(syncSettings&&!settingsDirty){for(const [k,v] of Object.entries(d.settings)){if(settings.elements[k])settings.elements[k].value=k==='tagline'&&String(v).trim().toLowerCase()==="cinematic cosplay portraits, in character and beyond the frame."?'':k==='about'&&String(v).trim().replace(/[’]/g,"'")==="I'm Yamada Yui, a cosplay photographer based in Malaysia. I enjoy translating the details, personality, and atmosphere of a character into a photograph."?"I’m Yamada Yui, a cosplay photographer based in Malaysia. I chase good light, dramatic angles, and the perfect frame (usually while crouching somewhere questionable).":v;}}
const selected=gallerySelect.value;gallerySelect.innerHTML='<option value="" disabled>Choose a destination</option><option value="__public__">Public portfolio</option>'+d.galleries.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.title)+'</option>').join('');gallerySelect.value=[...gallerySelect.options].some(o=>o.value===selected)?selected:'';updateUploadDestination();
$('#galleries').innerHTML=d.galleries.map(g=>'<div class="admin-item"><strong>'+esc(g.title)+'</strong><code>'+esc(g.code)+'</code><button type="button" data-gallery-edit="'+esc(g.id)+'">Rename</button><button data-copy="'+esc(g.code)+'">Copy share link</button><button data-delete="'+esc(g.id)+'">Remove gallery</button></div>').join('')||'<p>No private galleries yet. Create a collection to get its share link.</p>';
$('#galleries').querySelectorAll('[data-gallery-edit]').forEach(b=>b.onclick=()=>openGalleryEditor(d.galleries.find(g=>g.id===b.dataset.galleryEdit),b));$('#galleries').querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const link=location.origin+'/?gallery='+encodeURIComponent(b.dataset.copy)+'#client-access';try{await navigator.clipboard.writeText(link);msg('Share link copied')}catch{msg(link,'success',true)}});$('#galleries').querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('Remove this gallery and its photographs?'))run(()=>api('/api/admin/gallery/'+b.dataset.delete,{method:'DELETE'}),'Gallery removed',b,'Removing…')});
$('#photos').innerHTML=d.photos.map(p=>'<div class="admin-item"><button type="button" class="studio-preview-photo" data-preview="'+esc(p.id)+'" aria-label="Preview '+esc(p.title)+'"><img src="'+esc(p.src)+'" loading="lazy" alt=""></button><strong>'+esc(p.title)+'</strong><span>'+esc(p.gallery?d.galleries.find(g=>g.id===p.gallery)?.title:'Public')+'</span><button type="button" data-edit="'+esc(p.id)+'">Edit</button><button data-remove="'+esc(p.id)+'">Remove</button></div>').join('')||'<p>No photos yet. Add a photograph to your archive.</p>';$('#photos').querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>openStudioPhotoViewer(b.dataset.preview,d.photos,b));$('#photos').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openPhotoEditor(d.photos.find(p=>p.id===b.dataset.edit),b));$('#photos').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(confirm('Remove this photograph?'))run(()=>api('/api/admin/photo/'+b.dataset.remove,{method:'DELETE'}),'Photo removed',b,'Removing…')});
$('#inquiries').innerHTML=d.inquiries.map(i=>'<div class="admin-item"><div><strong>'+esc(i.name)+'</strong> · <a href="mailto:'+esc(i.email)+'">'+esc(i.email)+'</a><p>'+esc(i.message)+'</p><small>'+esc(i.date)+'</small></div></div>').join('')||'<p>No inquiries yet. New messages will appear here.</p>';positionNav();}

// Preview images in the authorized archive without changing their metadata or visibility.
const studioViewer=$('#studio-photo-viewer'),studioViewerMedia=$('#studio-viewer-media');
let studioViewerPhotos=[],studioViewerIndex=0,studioViewerTrigger=null,studioViewerGeneration=0,studioViewerClosing=false,studioViewerCloseTimer=0,studioViewerOpenFrame=0;
function showStudioPhoto(index){
 if(!studioViewerPhotos.length||studioViewerClosing)return;
 studioViewerIndex=(index+studioViewerPhotos.length)%studioViewerPhotos.length;
 const p=studioViewerPhotos[studioViewerIndex],generation=++studioViewerGeneration;
 studioViewerMedia.setAttribute('aria-busy','true');
 $('#studio-viewer-count').textContent=String(studioViewerIndex+1).padStart(2,'0')+' / '+String(studioViewerPhotos.length).padStart(2,'0');
 $('#studio-viewer-title').textContent=p.title||'Photograph';$('#studio-viewer-description').textContent=p.category||'';
 for(const id of ['studio-viewer-prev','studio-viewer-next'])$('#'+id).disabled=studioViewerPhotos.length<2;
 const next=document.createElement('img');next.alt=p.title||'Photograph';next.decoding='async';next.draggable=false;
 next.addEventListener('load',async()=>{try{await next.decode()}catch{}if(generation!==studioViewerGeneration)return;studioViewerMedia.replaceChildren(next);studioViewerMedia.setAttribute('aria-busy','false');},{once:true});
 next.addEventListener('error',()=>{if(generation!==studioViewerGeneration)return;const note=document.createElement('p');note.textContent='Could not load the photograph.';studioViewerMedia.replaceChildren(note);studioViewerMedia.setAttribute('aria-busy','false');},{once:true});
 next.src=p.src;
}
function openStudioPhotoViewer(id,photos,trigger){
 const selected=photos.find(p=>p.id===id);if(!selected||studioViewer.open)return;
 studioViewerPhotos=photos.filter(p=>(p.gallery||'')===(selected.gallery||''));studioViewerTrigger=trigger;
 showStudioPhoto(studioViewerPhotos.findIndex(p=>p.id===id));studioViewer.classList.add('viewer-opening');studioViewer.showModal();
 const present=()=>{studioViewerOpenFrame=0;if(!studioViewer.open||studioViewerClosing)return;studioViewer.classList.remove('viewer-opening');studioViewer.classList.add('viewer-presented')};
 if(calmMotion||matchMedia('(prefers-reduced-motion: reduce)').matches)present();
 else studioViewerOpenFrame=requestAnimationFrame(()=>{studioViewerOpenFrame=requestAnimationFrame(present)});
}
function closeStudioPhotoViewer(){
 if(!studioViewer.open||studioViewerClosing)return;
 if(studioViewerOpenFrame){cancelAnimationFrame(studioViewerOpenFrame);studioViewerOpenFrame=0;}studioViewer.classList.remove('viewer-opening');
 if(calmMotion||matchMedia('(prefers-reduced-motion: reduce)').matches){studioViewer.close();return;}
 studioViewerClosing=true;studioViewer.classList.remove('viewer-presented');studioViewer.classList.add('viewer-closing');
 studioViewerCloseTimer=setTimeout(()=>{if(studioViewer.open)studioViewer.close()},500);
}
$('#studio-viewer-close').addEventListener('click',closeStudioPhotoViewer);
studioViewer.addEventListener('cancel',e=>{e.preventDefault();closeStudioPhotoViewer()});
$('#studio-viewer-prev').addEventListener('click',()=>showStudioPhoto(studioViewerIndex-1));
$('#studio-viewer-next').addEventListener('click',()=>showStudioPhoto(studioViewerIndex+1));
studioViewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showStudioPhoto(studioViewerIndex+(e.key==='ArrowLeft'?-1:1));}});
studioViewer.addEventListener('close',()=>{if(studioViewerOpenFrame){cancelAnimationFrame(studioViewerOpenFrame);studioViewerOpenFrame=0;}clearTimeout(studioViewerCloseTimer);studioViewerCloseTimer=0;studioViewerClosing=false;studioViewer.classList.remove('viewer-presented','viewer-opening','viewer-closing');studioViewerGeneration++;studioViewerMedia.replaceChildren();studioViewerPhotos=[];studioViewerMedia.setAttribute('aria-busy','false');studioViewerTrigger?.focus({preventScroll:true});studioViewerTrigger=null;});

const galleryEditor=$('#gallery-editor'),editGalleryForm=$('#edit-gallery-form');let editingGallery=null,galleryTrigger=null;
function openGalleryEditor(gallery,trigger){if(!gallery||activeAction)return;editingGallery=gallery;galleryTrigger=trigger;$('#edit-gallery-title').value=gallery.title;galleryEditor.showModal();$('#edit-gallery-title').focus();}
$('#edit-gallery-cancel').addEventListener('click',()=>{if(!activeAction)galleryEditor.close();});
galleryEditor.addEventListener('cancel',e=>{if(activeAction)e.preventDefault();});
galleryEditor.addEventListener('close',()=>{editingGallery=null;if(galleryTrigger?.isConnected)galleryTrigger.focus();galleryTrigger=null;});
editGalleryForm.addEventListener('submit',async e=>{e.preventDefault();if(!editingGallery||activeAction)return;const title=$('#edit-gallery-title').value.trim(),id=editingGallery.id;if(!title){msg('Enter a gallery name.','error',true);return;}let saved=false;await run(async()=>{await api('/api/admin/gallery/'+encodeURIComponent(id),json('PUT',{title}));saved=true;},'Gallery renamed',e.submitter,'Saving…');if(saved){galleryEditor.close();[...document.querySelectorAll('[data-gallery-edit]')].find(b=>b.dataset.galleryEdit===id)?.focus();}});
const photoEditor=$('#photo-editor'),editPhotoForm=$('#edit-photo-form');let editingPhoto=null,editTrigger=null;
function openPhotoEditor(photo,trigger){
  if(!photo||activeAction)return;
  editingPhoto=photo;editTrigger=trigger;
  $('#edit-photo-title').value=photo.title;const categorySelect=$('#edit-photo-category');const series=(isLegacyCategory(photo.category)||(photo.id==='yui-3441'&&String(photo.category).toLowerCase()==='arknights'))?(KNOWN_SERIES[photo.id]||photo.category):normalizeSeries(photo.category);if(series&&![...categorySelect.options].some(o=>o.value===series))categorySelect.add(new Option(series,series));categorySelect.value=series||'';$('#edit-photo-custom-series').value='';syncCustomSeries('edit-photo');
  $('#edit-camera-original').value='';const c=photo.camera||{};$('#edit-camera-current').textContent=[c.iso?'ISO '+c.iso:'',c.shutter?(c.shutter<1?'1/'+Math.round(1/c.shutter)+'s':c.shutter+'s'):'',c.aperture?'f/'+c.aperture:''].filter(Boolean).join(' · ')||'No camera settings saved';
  $('#edit-photo-preview').src=photo.src;$('#edit-photo-preview').alt=photo.title;
  $('#edit-photo-notice').textContent=photo.gallery?'Private collection · access stays unchanged.':'Public portfolio · visibility stays unchanged.';
  photoEditor.showModal();$('#edit-photo-title').focus();
}
$('#edit-photo-cancel').addEventListener('click',()=>{if(!activeAction)photoEditor.close();});
photoEditor.addEventListener('cancel',e=>{if(activeAction)e.preventDefault()});
photoEditor.addEventListener('close',()=>{editingPhoto=null;$('#edit-photo-preview').removeAttribute('src');const trigger=editTrigger;editTrigger=null;if(trigger?.isConnected)trigger.focus();});
editPhotoForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!editingPhoto||activeAction)return;
  const title=$('#edit-photo-title').value.trim(),category=selectedSeries('edit-photo');if(!title||!category||category.length>50){msg('Enter a title and series (up to 50 characters).','error',true);return;}
  const id=editingPhoto.id,button=e.submitter;let saved=false;
  await run(async()=>{const original=$('#edit-camera-original').files[0];let options=json('PUT',{title,category});if(original){if(!allowedPhoto(original))throw Error('Choose an original JPEG, PNG or WebP up to 15 MB.');const form=new FormData();form.set('title',title);form.set('category',category);form.set('original',original);options={method:'PUT',body:form};}await api('/api/admin/photo/'+encodeURIComponent(id),options);saved=true;},'Photo details updated',button,'Saving…');
  if(saved){photoEditor.close();const next=[...document.querySelectorAll('[data-edit]')].find(b=>b.dataset.edit===id);next?.focus();}
});
async function run(fn,success,button,pending='Working…',syncSettings=false){if(activeAction){msg('Another update is in progress. Please wait.','pending',true);return;}activeAction=true;const original=button?.innerHTML;if(button){button.disabled=true;button.setAttribute('aria-busy','true');button.textContent=pending;}msg(pending,'pending',true);try{await fn();if(syncSettings && typeof syncSettings==='function' && syncSettings())setDirty(false);await refresh(!!syncSettings);msg(success);}catch(e){msg(e.message,'error',true);}finally{activeAction=false;if(button?.isConnected){button.innerHTML=original;button.disabled=false;button.removeAttribute('aria-busy');}}}
function json(method,body){return{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}}
settings.onsubmit=e=>{e.preventDefault();const vals=Object.fromEntries(new FormData(e.currentTarget));run(()=>api('/api/admin/settings',json('PUT',vals)),'Content saved',e.submitter||settings.querySelector('button'),'Saving…',()=>Object.entries(vals).every(([k,v])=>settings.elements[k]?.value===v))};
$('#newGallery').onsubmit=e=>{e.preventDefault();let f=e.currentTarget,values=Object.fromEntries(new FormData(f));run(async()=>{await api('/api/admin/gallery',json('POST',values));f.reset()},'Gallery created',e.submitter||f.querySelector('button'),'Creating…')};
// A queue uses the existing authenticated upload endpoint, one original at a time.
// The existing archive prepends photos, so submit in reverse selection order.
const uploadForm=$('#upload'),fileInput=$('#photo-file'),uploadButton=$('#upload-submit');
let uploadQueue=[],uploadBatch=null,uploading=false,uploadNote='';
const maxPhoto=15*1024*1024;
const allowedPhoto=f=>f.size>=12&&f.size<=maxPhoto&&
  (/^image\/(jpeg|png|webp)$/.test(f.type)||(!f.type&&/\.(jpe?g|png|webp)$/i.test(f.name)));
const photoSize=n=>n>=1024*1024?(n/1024/1024).toFixed(1)+' MB':Math.ceil(n/1024)+' KB';
function updateUploadDestination(){
  const dest=gallerySelect.selectedOptions[0];
  $('#upload-destination').textContent=gallerySelect.value==='__public__'?'Public portfolio · anyone can see these photographs.':gallerySelect.value?'Private collection · '+(dest?.textContent||''):'Select your collection before uploading.';
  $('#upload-destination').dataset.public=String(gallerySelect.value==='__public__');
}
function renderUpload(){
  const total=uploadQueue.length,done=uploadQueue.filter(x=>x.state==='done').length,failed=uploadQueue.filter(x=>x.state==='failed').length,invalid=uploadQueue.filter(x=>x.state==='invalid').length;
  $('#upload-queue').hidden=!total;
  $('#upload-count').textContent=uploadBatch?done+' / '+total+' uploaded':total+' selected';
  $('#upload-progress').max=total||1;$('#upload-progress').value=done;
  $('#upload-files').innerHTML=uploadQueue.map(x=>'<li data-state="'+esc(x.state)+'"><div><strong>'+esc(x.file.name)+'</strong><small>'+esc(photoSize(x.file.size))+(x.title?' · '+esc(x.title):'')+'</small></div><span>'+esc({ready:'Ready',uploading:'Uploading…',done:'✓ Uploaded',failed:'Retry needed',invalid:'Invalid file'}[x.state])+ (x.error?'<small>'+esc(x.error)+'</small>':'')+'</span></li>').join('');
  const locked=uploading||!!uploadBatch;
  ['#photo-title','#photo-category','#gallerySelect','#photo-file'].forEach(sel=>$(sel).disabled=locked);syncCustomSeries('photo');
  $('#upload-clear').disabled=uploading;
  uploadButton.disabled=uploading||!total||(!uploadBatch&&invalid===total)||(!!uploadBatch&&done+invalid===total);
  uploadButton.setAttribute('aria-busy',String(uploading));
  uploadButton.textContent=uploading?'UPLOADING…':uploadBatch&&failed?'RETRY FAILED PHOTOS':total>1?'UPLOAD '+total+' PHOTOS':'UPLOAD PHOTO';if(!uploading){const arrow=document.createElement('span');arrow.className='yui-accent-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';uploadButton.append(' ',arrow);}
  $('#upload-result').textContent=uploadNote|| (invalid?invalid+' file'+(invalid===1?' is':'s are')+' unsupported or larger than 15 MB. Valid files can still be uploaded.':'');
}
fileInput.addEventListener('change',()=>{
  uploadBatch=null;uploadNote='';
  uploadQueue=[...fileInput.files].map(file=>({file,state:allowedPhoto(file)?'ready':'invalid',id:crypto.randomUUID(),error:allowedPhoto(file)?'':'Choose JPEG, PNG or WebP, 15 MB or smaller.'}));
  renderUpload();
});
gallerySelect.addEventListener('change',updateUploadDestination);
$('#upload-clear').addEventListener('click',()=>{if(uploading)return;fileInput.value='';uploadQueue=[];uploadBatch=null;uploadNote='';renderUpload();updateUploadDestination();});
uploadForm.addEventListener('submit',async e=>{
  e.preventDefault();if(uploading||activeAction||!uploadQueue.length)return;
  if(!uploadBatch){
    const category=selectedSeries('photo'),dest=gallerySelect.value,prefix=$('#photo-title').value.trim();
    if(!category||category.length>50||!dest){msg('Choose a series and destination first.','error',true);return;}
    uploadBatch={category,gallery:dest==='__public__'?'':dest};
    uploadQueue.forEach((x,i)=>{const fallback=x.file.name.replace(/\.[^.]+$/,'').trim()||'Photograph';
      x.title=prefix?(uploadQueue.length===1?prefix:prefix.slice(0,95)+' '+String(i+1).padStart(2,'0')):fallback.slice(0,100);});
  }
  activeAction=true;uploading=true;uploadNote='';renderUpload();
  try{
    for(const x of [...uploadQueue].reverse()){
      if(x.state!=='ready'&&x.state!=='failed')continue;
      x.state='uploading';x.error='';renderUpload();
      const form=new FormData();form.set('title',x.title);form.set('category',uploadBatch.category);form.set('gallery',uploadBatch.gallery);form.set('file',x.file);form.set('upload_id',x.id);
      try{await api('/api/admin/photo',{method:'POST',body:form});x.state='done';}
      catch(err){x.state='failed';x.error=err.message;}
      renderUpload();
    }
    const done=uploadQueue.filter(x=>x.state==='done').length,failed=uploadQueue.filter(x=>x.state==='failed').length,invalid=uploadQueue.filter(x=>x.state==='invalid').length;
    uploadNote=done+' of '+uploadQueue.length+' uploaded.'+(failed?' Retry '+failed+' failed file'+(failed===1?'':'s')+' without re-uploading successful ones.':'')+(invalid?' '+invalid+' invalid file'+(invalid===1?' was':'s were')+' skipped.':'');
    try{await refresh();}catch{uploadNote+=' Archive refresh failed; reload to see saved photographs.';}
    msg(uploadNote,failed||invalid?'error':'success',!!failed||!!invalid);
    // A finished queue is retained as a receipt until the owner clears it.
  }finally{uploading=false;activeAction=false;renderUpload();}
});
renderUpload();updateUploadDestination();
init().catch(e=>{$('#auth').setAttribute('aria-busy','false');$('#auth').textContent=e.message;msg(e.message,'error',true)});
