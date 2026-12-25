/* Browser-side, lossless download archive. No new backend permissions or services. */
(() => {
  'use strict';
  const encoder = new TextEncoder(), LIMIT = 500 * 1024 * 1024;
  const table = Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n&1)?(0xedb88320^(n>>>1)):(n>>>1);return n>>>0;});
  function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
  function safeName(value,fallback='photograph'){const name=String(value||'').normalize('NFC').replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g,'-').replace(/^[.\s]+|[.\s]+$/g,'').slice(0,100);return name||fallback;}
  function extension(photo){const type=photo.mime||'';if(type==='image/jpeg')return 'jpg';if(type==='image/png')return 'png';if(type==='image/webp')return 'webp';const path=String(photo.src).split('?')[0];return /\.(jpe?g|png|webp)$/i.exec(path)?.[1].toLowerCase()||'jpg';}
  function fileName(photo,index){return String(index+1).padStart(3,'0')+' - '+safeName(photo.title)+'.'+extension(photo);}
  function urlFor(photo,base=location.href){const url=new URL(photo.src,base);if(url.origin!==new URL(base).origin)throw Error('Invalid photograph address.');return url.href;}
  function header(size){const bytes=new Uint8Array(size);return {bytes,v:new DataView(bytes.buffer)};}
  function dosDate(){const d=new Date();return {time:(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),date:((Math.max(1980,Math.min(2107,d.getFullYear()))-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate()};}
  async function makeZip(photos,{fetcher=fetch,signal,progress=()=>{},base=location.href,maxBytes=LIMIT}={}){
    if(!photos.length)throw Error('No photographs to download.');if(photos.length>65535)throw Error('Too many photographs for one ZIP. Please download individual frames.');
    const parts=[],central=[];let offset=0,centralSize=0,total=0;const stamp=dosDate();
    for(let i=0;i<photos.length;i++){
      signal?.throwIfAborted();progress(i,photos.length);
      const photo=photos[i],response=await fetcher(urlFor(photo,base),{signal,cache:'no-store',credentials:'same-origin',referrerPolicy:'no-referrer'});
      if(!response.ok||!/^image\/(jpeg|png|webp)(?:;|$)/i.test(response.headers.get('content-type')||''))throw Error('A photograph could not be downloaded. Check your access code and try again.');
      const expected=Number(response.headers.get('content-length')||0);if(total+expected>maxBytes)throw Error('This collection is too large for one ZIP on this browser. Download the individual photographs instead.');
      const blob=await response.blob();total+=blob.size;if(total>maxBytes)throw Error('This collection is too large for one ZIP on this browser. Download the individual photographs instead.');
      const name=encoder.encode(fileName(photo,i)),crc=crc32(new Uint8Array(await blob.arrayBuffer())),size=blob.size;
      const l=header(30);l.v.setUint32(0,0x04034b50,true);l.v.setUint16(4,20,true);l.v.setUint16(6,0x800,true);l.v.setUint16(10,stamp.time,true);l.v.setUint16(12,stamp.date,true);l.v.setUint32(14,crc,true);l.v.setUint32(18,size,true);l.v.setUint32(22,size,true);l.v.setUint16(26,name.length,true);
      const c=header(46);c.v.setUint32(0,0x02014b50,true);c.v.setUint16(4,20,true);c.v.setUint16(6,20,true);c.v.setUint16(8,0x800,true);c.v.setUint16(12,stamp.time,true);c.v.setUint16(14,stamp.date,true);c.v.setUint32(16,crc,true);c.v.setUint32(20,size,true);c.v.setUint32(24,size,true);c.v.setUint16(28,name.length,true);c.v.setUint32(42,offset,true);
      parts.push(l.bytes,name,blob);central.push(c.bytes,name);offset+=30+name.length+size;centralSize+=46+name.length;progress(i+1,photos.length);
    }
    signal?.throwIfAborted();const e=header(22);e.v.setUint32(0,0x06054b50,true);e.v.setUint16(8,photos.length,true);e.v.setUint16(10,photos.length,true);e.v.setUint32(12,centralSize,true);e.v.setUint32(16,offset,true);
    return new Blob([...parts,...central,e.bytes],{type:'application/zip'});
  }
  function saveBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  globalThis.FrameDownloads={safeName,fileName,urlFor,makeZip,saveBlob};
})();
