/* In-place booking on Concerts and Studio, matching Cosplay's booking flow.
   All requests use the existing same-origin inquiry API; no redirect or auth changes. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), drawer=$('book-drawer'), backdrop=$('book-backdrop'), dock=$('floating-dock');
const form=$('book-form'), closeBtn=$('btn-close-book'), confirm=$('book-confirm'), status=$('book-request-status');
if(!drawer||!backdrop||!form||!closeBtn||!dock||!confirm||!status)return;
const buttons=[$('dock-book'),$('concert-request')].filter(Boolean);
const packages=[...drawer.querySelectorAll('#book-packages button')];
const concert=dock.dataset.currentPage==='concerts';
let selected='MINI CON SET', opener=null, closing=false, submitting=false, lastBrief='', timer=0;
let background=[];
const say=(message)=>{status.textContent=message;status.classList.toggle('hidden',!message)};
function choose(value){
 selected=value;
 packages.forEach(b=>{const active=b.dataset.pkg===value;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
 const music=value==='CONCERT COVERAGE', field=$('bk-char');
 field.setAttribute('aria-label',music?'Artist or event':'Character');
 field.placeholder=music?'Artist / event name':'Character (e.g. Shinobu Kocho)';
 field.previousElementSibling.textContent=music?'Artist / event':'Character';
 $('bk-notes').placeholder=music?'Venue, performance details, coverage needs...':'Lighting mood, props, location ideas...';
}
function open(event){
 event?.preventDefault();
 if(!drawer.inert||closing)return;
 opener=event?.currentTarget||document.activeElement;
 if(concert)choose('CONCERT COVERAGE');
 document.documentElement.classList.add('book-open');
 buttons.forEach(b=>b.setAttribute('aria-expanded','true'));
 backdrop.classList.remove('opacity-0','invisible');drawer.classList.remove('translate-x-full');drawer.inert=false;
 background=[...document.querySelectorAll('body > header,body > main,body > footer,#floating-dock')].filter(el=>!el.contains(drawer)&&!el.inert);
 background.forEach(el=>el.inert=true);
 closeBtn.focus({preventScroll:true});
}
function close(){
 if(drawer.inert||closing)return;
 closing=true;document.documentElement.classList.add('book-closing');
 buttons.forEach(b=>b.setAttribute('aria-expanded','false'));
 drawer.inert=true;backdrop.classList.add('opacity-0','invisible');drawer.classList.add('translate-x-full');
 const finish=()=>{closing=false;document.documentElement.classList.remove('book-open','book-closing');background.forEach(el=>el.inert=false);background=[];if(opener?.isConnected&&opener.tabIndex!==-1)opener.focus({preventScroll:true})};
 clearTimeout(timer);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('calm-motion')||document.documentElement.classList.contains('calm-motion'))finish();else timer=setTimeout(finish,340);
}
buttons.forEach(b=>b.addEventListener('click',open));
closeBtn.addEventListener('click',close);backdrop.addEventListener('click',close);
packages.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.pkg)));
choose(concert?'CONCERT COVERAGE':'MINI CON SET');
drawer.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
 if(e.key!=='Tab')return;
 const controls=[...drawer.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled])')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
 if(!controls.length)return;
 const first=controls[0],last=controls.at(-1);
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus({preventScroll:true})}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus({preventScroll:true})}
});
form.addEventListener('submit',async e=>{
 e.preventDefault();if(submitting||!form.reportValidity())return;
 const btn=form.querySelector('[type=submit]');
 const name=$('bk-name').value.trim(),email=$('bk-contact').value.trim(),character=$('bk-char').value.trim(),date=$('bk-date').value||'Flexible',notes=$('bk-notes').value.trim();
 if(!name||!email||!character){say('Please complete the required fields.');return}
 const message=[(selected==='CONCERT COVERAGE'?'Artist / event: ':'Character: ')+character,'Date: '+date,'Shoot type: '+selected,'Notes: '+notes].join('\n');
 submitting=true;btn.disabled=true;btn.textContent='Sending…';say('');
 try{
  const request=window.localPreviewFetch||window.fetch.bind(window);
  const response=await request('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,message})});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'Unable to send your inquiry. Please try again.');
  lastBrief=message;$('book-confirm-text').textContent='Your inquiry has been received. Yamada Yui will contact you about availability.';
  form.classList.add('hidden');confirm.classList.remove('hidden');$('btn-book-again').focus({preventScroll:true});
 }catch(error){say(error.message||'Unable to send your inquiry. Please try again.')}
 finally{submitting=false;btn.disabled=false;btn.innerHTML='Send inquiry <span class="yui-accent-arrow" aria-hidden="true">↗</span>'}
});
$('btn-book-again').addEventListener('click',()=>{confirm.classList.add('hidden');form.classList.remove('hidden');say('');$('bk-name').focus({preventScroll:true})});
$('btn-download-booking').addEventListener('click',()=>{const a=document.createElement('a');const url=URL.createObjectURL(new Blob([lastBrief],{type:'text/plain'}));a.href=url;a.download='shoot-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
})();
