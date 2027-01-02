/* Premium editing tools: filters, effects, text styles, HD export without watermark.
   Free members see them with a crown; Pro and Premium members can use them. */
(function(){
  "use strict";
  const CROWN='\u{1F451}';
  let paid=false, admin=false, hidden=false, reward=false, myUid='', link='', ready, marked=false;

  function check(){
    ready=import('./membership.js').then(m=>new Promise(res=>{
      const stop=m.auth.onAuthStateChanged(async u=>{
        try{if(u){myUid=u.uid;link=m.referralLink(u.uid);await m.syncReferrals(u).catch(()=>{})}else{myUid=link=''}
          const me=u?await m.getMember(u.uid):null;reward=!!me&&!!m.logoFreeUntil(me);admin=!!me&&me.role==='admin';paid=!!me&&m.hasTier(me,'pro')}catch(e){paid=admin=reward=false}
        if(typeof draw==='function'&&typeof raf!=='undefined'&&!raf)draw();
        setTimeout(()=>stop(),0);res();
      });
    })).catch(()=>{});
    return ready;
  }
  check();
  addEventListener('focus',check);   // e.g. back from the pricing tab
  // never keep an export waiting long for a slow network
  window.premReady=()=>Promise.race([ready,new Promise(r=>setTimeout(r,4000))]);
  window.premPaid=()=>paid||admin;
  window.hasLogo=()=>!paid&&!reward&&!hidden;

  const FILTERS=[['','None'],['vintage','Vintage'],['warm','Warm'],['cool','Cool'],['bw','Black & white']];
  const FX=[['','None'],['snow','Snow'],['sparkle','Sparkles'],['confetti','Confetti'],['frame','White frame']];
  const STYLES=[['','Plain'],['outline','Outline'],['glow','Glow'],['neon','Neon'],['3d','3D']];

  /* ---- drawing (used on the design and on the preview thumbnails) ---- */
  function tint(g,w,h,mode,color,alpha){
    g.globalCompositeOperation=mode;g.globalAlpha=alpha;g.fillStyle=color;g.fillRect(0,0,w,h);
  }
  function filter(g,w,h,f){
    g.save();g.setTransform(1,0,0,1,0,0);
    if(f==='bw')tint(g,w,h,'saturation','#808080',1);
    if(f==='warm')tint(g,w,h,'soft-light','#ff8a00',.55);
    if(f==='cool')tint(g,w,h,'soft-light','#0077ff',.55);
    if(f==='vintage'){tint(g,w,h,'saturation','#808080',.45);tint(g,w,h,'soft-light','#b07a3c',.8);tint(g,w,h,'screen','#2a1a0a',.5)}
    g.restore();
  }
  const rnd=n=>{const v=Math.sin(n*91.7)*43758.5453;return v-Math.floor(v)};
  // k scales the size of the pieces; count is how many are drawn
  function effect(g,w,h,f,t,k,count){
    g.save();g.setTransform(1,0,0,1,0,0);
    if(f==='frame'){g.strokeStyle='#fff';g.lineWidth=56*k;g.strokeRect(28*k,28*k,w-56*k,h-56*k)}
    else for(let i=0;i<count;i++){
      const x=rnd(i+1)*w, fall=(rnd(i+2)*h+t*(120+rnd(i+3)*220))%h;
      if(f==='snow'){
        g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(x+Math.sin(t+i)*24*k,fall,(4+rnd(i+4)*8)*k,0,7);g.fill();
      }else if(f==='confetti'){
        g.save();g.translate(x,fall);g.rotate(t*3+i);
        g.fillStyle=['#ff4f9a','#ffd23f','#3bceac','#6d28d9','#2563eb'][i%5];g.fillRect(-10*k,-5*k,20*k,10*k);g.restore();
      }else{
        const y=rnd(i+2)*h, r=(8+rnd(i+4)*22)*Math.abs(Math.sin(t*2+i))*k;
        g.fillStyle='#fff6c2';g.beginPath();
        g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);
        g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fill();
      }
    }
    g.restore();
  }
  /* ---- the logo mark on free designs: seen while editing and in every download ---- */
  const WING=['M8 46C18 40 30 38 44 40C38 46 32 52 24 56Z','M8 46C16 32 32 24 52 22C44 28 38 36 32 46Z','M8 46C14 24 34 10 58 8C48 18 40 28 34 40Z'].map(d=>new Path2D(d));
  const BOX={x:W-150,y:H-150,s:120};   // bottom right corner, in design pixels
  const free=()=>!paid&&!reward&&!hidden;   // any active Pro or Premium plan, the free month included, has no logo
  // the hover outline in editor.html asks whether the pointer is on the logo
  window.logoAt=(x,y)=>free()&&x>=BOX.x&&y>=BOX.y&&x<=BOX.x+BOX.s&&y<=BOX.y+BOX.s?{x:BOX.x+BOX.s/2,y:BOX.y+BOX.s/2,w:BOX.s,h:BOX.s,marked}:null;
  function mark(g,clean){
    g.save();g.setTransform(1,0,0,1,0,0);
    g.translate(BOX.x+12,BOX.y+14);g.scale(1.5,1.5);
    g.globalAlpha=.9;g.lineJoin='round';g.lineWidth=2;g.fillStyle='#fff';g.strokeStyle='#111';
    for(const p of WING){g.fill(p);g.stroke(p)}
    g.restore();
    if(marked&&!clean){
      g.save();g.setTransform(1,0,0,1,0,0);g.strokeStyle='#3157e0';g.lineWidth=6;g.setLineDash([18,12]);
      g.strokeRect(BOX.x,BOX.y,BOX.s,BOX.s);g.restore();
    }
  }

  const pill=document.createElement('button');
  pill.type='button';pill.textContent='\u2715 Remove';pill.hidden=true;
  pill.style.cssText='position:fixed;z-index:40;padding:9px 14px;border:0;border-radius:999px;background:#172033;color:#fff;font:700 13px system-ui,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.3);cursor:pointer';
  document.body.appendChild(pill);
  function place(){
    const r=cv.getBoundingClientRect(), k=r.width/W;
    pill.style.left=Math.max(8,r.left+(BOX.x+BOX.s)*k-pill.offsetWidth)+'px';
    pill.style.top=Math.max(8,r.top+BOX.y*k-pill.offsetHeight-6)+'px';
  }
  function choose(on){
    if(marked===on)return;
    marked=on;pill.hidden=!on;
    if(on){sel=null;ui();place()}
    draw();
  }
  addEventListener('pointerdown',e=>{
    if(e.target===pill)return;
    const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)*W/r.width, y=(e.clientY-r.top)*H/r.height;
    const hit=free()&&e.target===cv&&x>=BOX.x&&y>=BOX.y&&x<=BOX.x+BOX.s&&y<=BOX.y+BOX.s;
    if(hit){e.preventDefault();e.stopPropagation()}
    choose(hit);
  },true);
  addEventListener('resize',()=>{if(marked)place()});
  addEventListener('scroll',()=>{if(marked)place()},true);

  function removeSheet(){
    openSheet('<div class="pm"><div class="pm-head"><h3>Remove logo</h3><span class="pm-badge">'+CROWN+' Premium</span></div>'
      +'<a class="pm-main" href="/pricing" target="_blank" rel="noopener">Buy Premium</a>'
      +'<button type="button" class="pm-sub" data-refer>Refer a friend</button>'
      +'<p class="pm-hint">Premium removes the logo. Or get 7 days without it for each friend who signs up with your link and verifies their email.</p>'
      +(admin?'<button type="button" class="pm-sub" data-hide-logo>Hide for now (admin only)</button>':'')
      +'<button type="button" class="pm-sub" onclick="closeSheet()">Not now</button></div>');
  }
  pill.onclick=()=>{choose(false);removeSheet()};
  async function refer(){
    if(!link){   // the link is personal, so an account is needed first
      window.open('/login?next='+encodeURIComponent('/account')+'#signup','_blank');
      return;
    }
    const data={title:'TemplateWing',text:'Make story and video templates on TemplateWing',url:link};
    try{
      if(navigator.share)await navigator.share(data);
      else{await navigator.clipboard.writeText(link);toast('Your invite link is copied. Send it to a friend')}
    }catch(e){if(e.name!=='AbortError')toast('Could not share. Copy this link: '+link)}
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-refer]'))refer();
    if(admin&&e.target.closest('[data-hide-logo]')){hidden=true;closeSheet();draw()}
  });

  const base=window.draw;
  window.draw=function(clean){
    base(clean);
    if(st.filter)filter(cx,W,H,st.filter);
    if(st.fx)effect(cx,W,H,st.fx,typeof T==='number'?T:1.5,1,st.fx==='sparkle'?45:110);
    if(free())mark(cx,clean);
  };
  window.premText=function(l,text,x,y){
    const s=l.style, z=l.size;
    if(!s){cx.fillText(text,x,y);return}
    cx.save();cx.lineJoin='round';
    if(s==='outline'){
      cx.strokeStyle=/^#(f|e)/i.test(l.color)?'#111':'#fff';cx.lineWidth=z*.14;cx.strokeText(text,x,y);cx.fillText(text,x,y);
    }else if(s==='glow'){
      cx.shadowColor=l.color.toLowerCase()==='#111111'?'#ffffff':l.color;cx.shadowBlur=z*.45;cx.fillText(text,x,y);cx.fillText(text,x,y);
    }else if(s==='neon'){
      cx.shadowColor='#ff2bd6';cx.shadowBlur=z*.4;cx.strokeStyle='#ff2bd6';cx.lineWidth=z*.07;cx.strokeText(text,x,y);
      cx.fillStyle='#fff';cx.fillText(text,x,y);
    }else if(s==='3d'){
      const face=cx.fillStyle;cx.fillStyle='rgba(0,0,0,.55)';
      for(let i=8;i>0;i--)cx.fillText(text,x+i*z*.012,y+i*z*.012);
      cx.fillStyle=face;cx.fillText(text,x,y);
    }
    cx.restore();
  };

  /* ---- what gets downloaded: full size for members, 720p for free (draw() adds the logo) ---- */
  window.exportCanvas=function(){
    if(paid||admin)return {canvas:cv,copy(){}};
    const c=document.createElement('canvas');c.width=720;c.height=1280;
    const g=c.getContext('2d');g.imageSmoothingQuality='high';
    const copy=()=>g.drawImage(cv,0,0,720,1280);
    copy();
    return {canvas:c,copy};
  };

  /* ---- the Premium panel ---- */
  const P='html body #sheet.pm-on#sheet';
  const style=document.createElement('style');
  style.textContent=`
body.pm-open #panel,body.pm-open #pclose{visibility:hidden !important}
P .card{background:#fff !important;color:#172033 !important;color-scheme:light;border:1px solid #e5e7eb;border-radius:20px;box-shadow:0 12px 34px rgba(15,23,42,.18) !important;padding:18px !important;font-family:Inter,system-ui,sans-serif}
P .pm-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
P h3{margin:0 !important;color:#172033 !important;font-size:17px !important;font-weight:800}
P .pm-badge{flex:none;padding:6px 10px;border-radius:9px;background:#fef0c3;color:#7a5200;font-size:12px;font-weight:700}
P h4{margin:18px 0 8px;color:#172033;font-size:14px;font-weight:700}
P .pm-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 10px}
P .pm-tile{display:flex;flex-direction:column;align-items:stretch;gap:6px;min-width:0;padding:0;border:0;background:none !important;box-shadow:none !important;color:#172033;font:500 12px Inter,system-ui,sans-serif;text-align:center;cursor:pointer}
P .pm-tile canvas{display:block;width:100%;aspect-ratio:24/17;border-radius:12px;background:#f2f4f9;box-shadow:none !important}
P .pm-tile[aria-pressed="true"]{color:#3157e0;font-weight:700}
P .pm-tile[aria-pressed="true"] canvas{box-shadow:0 0 0 2px #fff,0 0 0 4px #3157e0 !important}
P .pm-chips{display:flex;flex-wrap:wrap;gap:8px}
P .pm-chips button{padding:9px 14px;border:1px solid transparent;border-radius:10px;background:#f2f4f9;color:#172033;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}
P .pm-chips button[aria-pressed="true"]{border-color:#3157e0;background:#eef2ff;color:#3157e0}
P .pm-hint{margin:18px 0 0;padding:12px;border-radius:12px;background:#f2f4f9;color:#475069;font-size:13px}
P .pm-main{display:flex;align-items:center;justify-content:center;width:100%;height:46px;margin-top:14px;border:0;border-radius:12px;background:#3157e0;color:#fff;font:700 15px Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer}
P .pm-sub{width:100%;height:40px;margin-top:8px;border:0;border-radius:12px;background:#f2f4f9;color:#172033;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
@media(min-width:700px){P .card{max-width:340px;max-height:calc(100vh - 90px);overflow:auto}}
`.replace(/([{}])P /g,'$1'+P+' ').replace(/^P\b/gm,P).replace(/,P\b/g,','+P);
  document.head.appendChild(style);

  const sheet=document.getElementById('sheet');
  function sync(){
    const on=!sheet.hidden&&!!sheet.querySelector('.pm');
    if(sheet.classList.contains('pm-on')!==on)sheet.classList.toggle('pm-on',on);
    document.body.classList.toggle('pm-open',on);
  }
  new MutationObserver(sync).observe(sheet,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});

  function upsell(){
    openSheet('<div class="pm"><div class="pm-head"><h3>Pro feature</h3><span class="pm-badge">'+CROWN+' Premium</span></div>'
      +'<p class="pm-hint">Upgrade to use premium filters, effects and text styles, and to download in full HD without the logo.</p>'
      +'<a class="pm-main" href="/pricing" target="_blank" rel="noopener">See plans</a>'
      +'<button class="pm-sub" onclick="closeSheet()">Not now</button></div>');
  }

  /* the photo the previews are made from: selected, last uploaded, first in the design, background */
  function previewSource(){
    const l=layer(sel), of=x=>x&&x.type==='photo'&&(x.src||(imgs[x.id]&&imgs[x.id].src));
    const up=window.myUploads&&window.myUploads[window.myUploads.length-1];
    return of(l)||(up&&up.url)||of(st.layers.find(of))||st.bgImg||'';
  }
  function paint(canvas,kind,v,img){
    const g=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
    g.clearRect(0,0,w,h);
    if(img&&img.naturalWidth){
      const k=Math.max(w/img.naturalWidth,h/img.naturalHeight), dw=img.naturalWidth*k, dh=img.naturalHeight*k;
      g.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
    }else{
      const fill=g.createLinearGradient(0,0,w,h);fill.addColorStop(0,'#8fb5f0');fill.addColorStop(1,'#35566b');
      g.fillStyle=fill;g.fillRect(0,0,w,h);
    }
    if(kind==='filter'&&v)filter(g,w,h,v);
    if(kind==='fx'&&v)effect(g,w,h,v,1.5,.55,v==='sparkle'?9:36);
  }
  function group(title,kind,list,on){
    return '<h4>'+title+'</h4><div class="pm-grid">'+list.map(o=>
      '<button type="button" class="pm-tile" aria-pressed="'+(on===o[0])+'" data-prem="'+kind+'" data-v="'+o[0]+'"><canvas width="240" height="170"></canvas><span>'+o[1]+'</span></button>').join('')+'</div>';
  }
  function open(){
    const l=layer(sel), text=l&&l.type==='text', card=document.getElementById('card');
    const top=sheet.querySelector('.pm')?card.scrollTop:0;
    openSheet('<div class="pm"><div class="pm-head"><h3>Filters and effects</h3><span class="pm-badge">'+CROWN+' Premium</span></div>'
      +group('Filters','filter',FILTERS,st.filter||'')
      +group('Effects','fx',FX,st.fx||'')
      +(text?'<h4>Text style</h4><div class="pm-chips">'+STYLES.map(o=>'<button type="button" aria-pressed="'+((l.style||'')===o[0])+'" data-prem="style" data-v="'+o[0]+'">'+o[1]+'</button>').join('')+'</div>'
            :'<p class="pm-hint">For text styles, tap a text on your design first.</p>')
      +(window.openEffects&&!new URLSearchParams(location.search).get('t')?'<button type="button" class="pm-main" onclick="openEffects()">More animated effects</button>':'')
      +'<button type="button" class="pm-main" onclick="closeSheet()">Done</button></div>');
    sync();card.scrollTop=top;
    const tiles=[...card.querySelectorAll('.pm-tile')], src=previewSource(), img=new Image();
    const all=()=>tiles.forEach(b=>paint(b.firstChild,b.dataset.prem,b.dataset.v,img));
    all();
    if(src){img.onload=all;img.src=src}
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-prem]');if(!b)return;
    const kind=b.dataset.prem, v=b.dataset.v;
    if(v){await window.premReady();if(!paid){upsell();return}}
    if(kind==='style'){const l=layer(sel);if(l)l.style=v}else st[kind]=v;
    draw();open();
  });

  const rail=document.getElementById('rail');
  if(rail){
    const btn=document.createElement('button');
    btn.innerHTML='<b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v5M16.5 18.5h5"/></svg></b><span>Effects</span>';
    btn.onclick=()=>{if(raf)stop();open()};
    rail.append(btn);
  }
  draw();
})();
