/* Suppress only the decorative opening overlay after the first visit in this browser tab. */
(()=>{
 const key='yuihhh_intro_seen_v1',root=document.documentElement;
 let seen=false;
 try{seen=sessionStorage.getItem(key)==='1'}catch{}
 if(seen)root.classList.add('yui-intro-seen');
 window.yuiIntroSession={seen,mark(){try{sessionStorage.setItem(key,'1')}catch{}}};
})();
