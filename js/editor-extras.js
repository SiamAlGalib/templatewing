/* Auto-save draft, Reset template, Share video */
(()=>{
  const KEY='draft:'+(new URLSearchParams(location.search).get('t')||'blank');
  let db,ready=false,stopped=false,last='';
  const open=new Promise((ok,no)=>{
    const q=indexedDB.open('tc-drafts',1);
    q.onupgradeneeded=()=>q.result.createObjectStore('d');
    q.onsuccess=()=>{db=q.result;ok()};q.onerror=no;
  });
  const run=(write,fn)=>new Promise((ok,no)=>{
    const tx=db.transaction('d',write?'readwrite':'readonly'),q=fn(tx.objectStore('d'));
    tx.oncomplete=()=>ok(q.result);tx.onerror=no;
  });

  const cache=new WeakMap();
  function pack(im){
    if(!im||!im.src) return null;
    if(!im.src.startsWith('blob:')) return im.src;
    if(!cache.has(im)){
      if(!im.complete||!im.naturalWidth) return null;
      const k=Math.min(1,2160/Math.max(im.naturalWidth,im.naturalHeight));
      const c=document.createElement('canvas');
      c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      cache.set(im,c.toDataURL('image/webp',.92));
    }
    return cache.get(im);
  }
  const edited=()=>{const u=document.querySelector('#dk-hist button');return !!u&&!u.disabled};
  function snapshot(){
    const pics={};
    for(const id in imgs){const src=pack(imgs[id]);if(src) pics[id]=src}
    const data={st:JSON.stringify(st),pics,dur:typeof dur!=='undefined'?dur:null};
    const sig=data.st+data.dur+Object.values(pics).map(v=>v.length+v.slice(-20)).join();
    return {data,sig};
  }
  async function save(){
    if(!ready||stopped||!edited()) return;
    try{
      const {data,sig}=snapshot();
      if(sig===last) return;
      await run(true,s=>s.put(data,KEY));last=sig;
    }catch(e){console.warn('Draft not saved',e)}
  }

  function restore(d){
    st=JSON.parse(d.st);
    imgs={};
    for(const id in d.pics){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>draw();im.src=d.pics[id];imgs[id]=im}
    uid=Math.max(uid,...st.layers.map(l=>(Number(l.id)||0)+1));
    if(d.dur&&d.dur!==dur) setDur(d.dur);
    sel=null;draw();ui();
  }
  const BTN='border:2px solid #000;border-radius:999px;padding:8px 16px;font:700 14px system-ui,sans-serif;cursor:pointer;';
  function banner(id,text,yes,no,onYes,onNo,showNo=true){
    document.getElementById(id)?.remove();
    const b=document.createElement('div');b.id=id;
    b.style.cssText='position:fixed;z-index:9000;top:64px;right:14px;background:#fff;color:#111;border:2px solid #000;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;font:600 14px system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.2)';
    const t=document.createElement('span');t.textContent=text;b.appendChild(t);
    const actions=[[yes,onYes,'background:#c5f53c;color:#111']];
    if(showNo) actions.push([no,onNo,'background:#fff;color:#111']);
    actions.forEach(([label,fn,look])=>{
      const x=document.createElement('button');x.type='button';x.textContent=label;x.style.cssText=BTN+look;
      x.onclick=()=>{b.remove();fn&&fn()};b.appendChild(x);
    });
    document.body.appendChild(b);
  }

  async function isAdmin(){
    try{
      const [{auth,getMember},{onAuthStateChanged}]=await Promise.all([
        import('./membership.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js')
      ]);
      const user=auth.currentUser||await new Promise(resolve=>{
        const off=onAuthStateChanged(auth,u=>{off();resolve(u)});
      });
      if(!user) return false;
      const member=await getMember(user.uid);
      return member?.role==='admin';
    }catch(e){console.warn('Could not verify editor admin role',e);return false}
  }

  async function start(){
    await open;
    const d=await run(false,s=>s.get(KEY));
    if(d){
      const admin=await isAdmin();
      banner('tc-restore','Continue your last draft?','Restore','Delete draft',
        ()=>{
          restore(d);
          // Treat the recovered version as the current baseline. Only later edits
          // should create a new recovery draft.
          last=snapshot().sig;
          ready=true;
        },
        async()=>{
          await run(true,s=>s.delete(KEY));
          // Prevent the periodic autosave from immediately recreating the
          // draft the user just deleted; later edits will be saved normally.
          last=snapshot().sig;
          ready=true;
        },
        admin);
    }else ready=true;
  }
  const wait=setInterval(()=>{
    if(document.documentElement.classList.contains('tc-loading')||!document.getElementById('dk-hist')) return;
    clearInterval(wait);
    setTimeout(()=>start().catch(e=>console.warn('Drafts unavailable',e)),1200);
  },200);
  setInterval(save,2000);
  addEventListener('pagehide',save);

  /* Reset button beside undo and redo */
  const add=setInterval(()=>{
    const box=document.getElementById('dk-hist');
    if(!box) return;
    clearInterval(add);
    const r=document.createElement('button');r.type='button';r.title='Reset template';r.innerHTML='&#8635;';
    r.onclick=async()=>{
      if(!confirm('Reset to the original template? Your changes and saved draft will be removed.')) return;
      stopped=true;
      try{await open;await run(true,s=>s.delete(KEY))}catch(e){}
      location.reload();
    };
    box.appendChild(r);
  },200);

  /* Share button after a video is exported */
  let recorded=0;
  if(window.MediaRecorder){
    const go=MediaRecorder.prototype.start;
    MediaRecorder.prototype.start=function(...a){
      recorded=Date.now();
      return go.apply(this,a);
    };
  }
  const make=URL.createObjectURL;
  URL.createObjectURL=function(blob){
    if(blob&&/^video\//.test(blob.type)&&Date.now()-recorded<120000) offer(blob);
    return make.call(URL,blob);
  };
  function offer(blob){
    if(!navigator.canShare) return;
    const type=blob.type.split(';')[0];
    const file=new File([blob],'my-story.'+(type.includes('mp4')?'mp4':'webm'),{type});
    if(!navigator.canShare({files:[file]})) return;
    banner('tc-share','Your video is ready','Share','Close',
      ()=>navigator.share({files:[file]}).catch(()=>{}));
  }
})();
