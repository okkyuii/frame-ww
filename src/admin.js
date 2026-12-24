const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const settings=$('#settings'),gallerySelect=$('#gallerySelect'),nav=$('.studio-nav');let settingsDirty=false,toastTimer,activeAction=false,navFrame=0,preferredNav=null;
async function api(path,opts={}){const r=await fetch(path,opts);let d;try{d=await r.json()}catch{throw Error('Unable to read the server response. Please try again.')}if(!r.ok)throw new Error(d.error||'Request failed');return d}
function msg(t,tone='success',persistent=false){const box=$('#message');clearTimeout(toastTimer);box.textContent=t;box.dataset.tone=tone;box.classList.remove('studio-toast-dismiss');if(!persistent&&tone==='success')toastTimer=setTimeout(()=>box.classList.add('studio-toast-dismiss'),4200);}
const themeModes=['auto','light','dark','cream'],themeNames={auto:'sage',light:'paper',dark:'dark',cream:'cream'};let themeMode='auto';try{const saved=JSON.parse(localStorage.getItem('frameww_theme_mode_v1'));if(themeModes.includes(saved))themeMode=saved}catch{}
function studioTheme(){document.body.dataset.theme=themeNames[themeMode];$('#studio-theme').setAttribute('aria-label','Appearance: '+themeNames[themeMode]+'. Switch appearance')};studioTheme();$('#studio-theme').addEventListener('click',()=>{themeMode=themeModes[(themeModes.indexOf(themeMode)+1)%themeModes.length];try{localStorage.setItem('frameww_theme_mode_v1',JSON.stringify(themeMode))}catch{};studioTheme()});
function setDirty(dirty){settingsDirty=dirty;const note=$('#settings-dirty');note.dataset.dirty=String(dirty);note.textContent=dirty?'Unsaved changes · save when ready.':'';}
settings.addEventListener('input',()=>setDirty(true));
function updateCount(selector,value){const el=$(selector),text=String(value).padStart(2,'0');if(el.textContent!==text){el.textContent=text;el.classList.remove('studio-count-changed');requestAnimationFrame(()=>el.classList.add('studio-count-changed'));}}
function positionNav(){if(navFrame)return;navFrame=requestAnimationFrame(()=>{navFrame=0;if($('#dashboard').hidden)return;const links=[...nav.querySelectorAll('a')];let active=links[0],best=-Infinity;for(const link of links){const section=document.getElementById(link.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=Math.max(125,innerHeight*.3)&&(top>best+1||(Math.abs(top-best)<=1&&link===preferredNav))){active=link;best=top;}}if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)active=links.at(-1);links.forEach(link=>{if(link===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});const r=active.getBoundingClientRect(),n=nav.getBoundingClientRect();nav.style.setProperty('--nav-x',`${r.left-n.left}px`);nav.style.setProperty('--nav-width',`${r.width}px`);nav.style.setProperty('--nav-ready','1');});}
window.addEventListener('scroll',positionNav,{passive:true});window.addEventListener('resize',positionNav,{passive:true});
nav.addEventListener('click',e=>{const link=e.target.closest('a');if(link){const target=document.getElementById(link.hash.slice(1));if(target){e.preventDefault();preferredNav=link;history.replaceState(null,'',link.hash);target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}}});
function enterStudio(){positionNav();if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const observer=new IntersectionObserver(entries=>{entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('studio-enter');observer.unobserve(target);}})},{threshold:.08});document.querySelectorAll('.studio-overview>div,.studio-panel').forEach((el,i)=>{if(i<3)el.style.setProperty('--entry-delay',`${i*45}ms`);observer.observe(el);});}
async function init(){let a=await api('/api/session');$('#auth').setAttribute('aria-busy','false');if(!a.admin){$('#auth').innerHTML='<p>'+esc(a.signedIn?'This account is not authorized as the studio owner.':'Sign in with your authorized owner account to manage your photography.')+'</p><a class="key orange-key" href="'+esc(a.signIn)+'" target="_top">'+esc(a.authProvider==='github'?'SIGN IN WITH GITHUB':a.local?'SIGN IN WITH GOOGLE':'SIGN IN WITH CHATGPT')+'</a><p>'+esc(a.authProvider==='github'?'Use the authorized studio owner GitHub account.':a.local?'Use the authorized studio owner Google account.':'Use the authorized ChatGPT account; Google sign-in depends on your ChatGPT account login method.')+'</p>';return}$('#auth').innerHTML='<p>Signed in as '+esc(a.email)+'</p><a href="'+esc(a.signOut)+'" target="_top">Sign out</a>';$('#dashboard').hidden=false;enterStudio();await refresh(true);}
async function refresh(syncSettings=false){const d=await api('/api/admin');updateCount('#public-count',d.photos.filter(p=>!p.gallery).length);updateCount('#gallery-count',d.galleries.length);updateCount('#inquiry-count',d.inquiries.length);
if(syncSettings&&!settingsDirty){for(const [k,v] of Object.entries(d.settings)){if(settings.elements[k])settings.elements[k].value=v;}}
const selected=gallerySelect.value;gallerySelect.innerHTML='<option value="" disabled>Choose a destination</option><option value="__public__">Public portfolio</option>'+d.galleries.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.title)+'</option>').join('');gallerySelect.value=[...gallerySelect.options].some(o=>o.value===selected)?selected:'';updateUploadDestination();
$('#galleries').innerHTML=d.galleries.map(g=>'<div class="admin-item"><strong>'+esc(g.title)+'</strong><code>'+esc(g.code)+'</code><button type="button" data-gallery-edit="'+esc(g.id)+'">Rename</button><button data-copy="'+esc(g.code)+'">Copy share link</button><button data-delete="'+esc(g.id)+'">Remove gallery</button></div>').join('')||'<p>No private galleries yet. Create a collection to get its share link.</p>';
$('#galleries').querySelectorAll('[data-gallery-edit]').forEach(b=>b.onclick=()=>openGalleryEditor(d.galleries.find(g=>g.id===b.dataset.galleryEdit),b));$('#galleries').querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const link=location.origin+'/?gallery='+encodeURIComponent(b.dataset.copy)+'#clients';try{await navigator.clipboard.writeText(link);msg('Share link copied')}catch{msg(link,'success',true)}});$('#galleries').querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('Remove this gallery and its photographs?'))run(()=>api('/api/admin/gallery/'+b.dataset.delete,{method:'DELETE'}),'Gallery removed',b,'Removing…')});
$('#photos').innerHTML=d.photos.map(p=>'<div class="admin-item"><img src="'+esc(p.src)+'" loading="lazy" alt=""><strong>'+esc(p.title)+'</strong><span>'+esc(p.gallery?d.galleries.find(g=>g.id===p.gallery)?.title:'Public')+'</span><button type="button" data-edit="'+esc(p.id)+'">Edit details</button><button data-remove="'+esc(p.id)+'">Remove</button></div>').join('')||'<p>No photos yet. Add a photograph to your archive.</p>';$('#photos').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openPhotoEditor(d.photos.find(p=>p.id===b.dataset.edit),b));$('#photos').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(confirm('Remove this photograph?'))run(()=>api('/api/admin/photo/'+b.dataset.remove,{method:'DELETE'}),'Photo removed',b,'Removing…')});
$('#inquiries').innerHTML=d.inquiries.map(i=>'<div class="admin-item"><div><strong>'+esc(i.name)+'</strong> · <a href="mailto:'+esc(i.email)+'">'+esc(i.email)+'</a><p>'+esc(i.message)+'</p><small>'+esc(i.date)+'</small></div></div>').join('')||'<p>No inquiries yet. New messages will appear here.</p>';positionNav();}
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
  $('#edit-photo-title').value=photo.title;$('#edit-photo-category').value=photo.category;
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
  const title=$('#edit-photo-title').value.trim(),category=$('#edit-photo-category').value.trim();if(!title||!category){msg('Enter a title and category.','error',true);return;}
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
  ['#photo-title','#photo-category','#gallerySelect','#photo-file'].forEach(sel=>$(sel).disabled=locked);
  $('#upload-clear').disabled=uploading;
  uploadButton.disabled=uploading||!total||(!uploadBatch&&invalid===total)||(!!uploadBatch&&done+invalid===total);
  uploadButton.setAttribute('aria-busy',String(uploading));
  uploadButton.textContent=uploading?'UPLOADING…':uploadBatch&&failed?'RETRY FAILED PHOTOS ↗':total>1?'UPLOAD '+total+' PHOTOS ↗':'UPLOAD PHOTO ↗';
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
    const category=$('#photo-category').value.trim(),dest=gallerySelect.value,prefix=$('#photo-title').value.trim();
    if(!category||!dest){msg('Choose a category and destination first.','error',true);return;}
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
