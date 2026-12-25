/* Original, brief UI cue. No audio assets, no external calls, no autoplay. */
(()=>{
 const key='yuihhh_toast_sound_v1';
 const option=document.getElementById('opt-toast-sound-toggle');
 const read=()=>{try{return localStorage.getItem(key)!=='false'}catch{return true}};
 const sync=()=>{if(option)option.checked=read()};
 sync();
 option?.addEventListener('change',()=>{try{localStorage.setItem(key,String(option.checked))}catch{}});
 window.addEventListener('storage',event=>{if(event.key===key)sync()});
 window.addEventListener('pageshow',sync);
 window.yuiPlayToastSound=()=>{
  if(!read()||document.hidden)return;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  let context;
  try {
   context=new C();
   const play=()=>{
    if(context.state!=='running'){context.close().catch(()=>{});return;}
    const at=context.currentTime,osc=context.createOscillator(),gain=context.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(520,at);osc.frequency.exponentialRampToValueAtTime(780,at+.095);
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.035,at+.018);gain.gain.exponentialRampToValueAtTime(.0001,at+.135);
    osc.connect(gain);gain.connect(context.destination);osc.onended=()=>context.close().catch(()=>{});osc.start(at);osc.stop(at+.145);
   };
   if(context.state==='running')play();else context.resume().then(play,()=>context.close().catch(()=>{}));
  }catch{context?.close?.().catch(()=>{});}
 };
})();
