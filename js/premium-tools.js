/* Premium editing tools: filters, effects, text styles, HD export without watermark.
   Free members see them with a crown; Pro and Premium members can use them. */
(function(){
  "use strict";
  const CROWN='\u{1F451}';
  let paid=false, ready;

  function check(){
    ready=import('./membership.js').then(m=>new Promise(res=>{
      const stop=m.auth.onAuthStateChanged(async u=>{
        try{paid=!!u&&m.hasTier(await m.getMember(u.uid),'pro')}catch(e){paid=false}
        setTimeout(()=>stop(),0);res();
      });
    })).catch(()=>{});
    return ready;
  }
  check();
  addEventListener('focus',check);   // e.g. back from the pricing tab
  // never keep an export waiting long for a slow network
  window.premReady=()=>Promise.race([ready,new Promise(r=>setTimeout(r,4000))]);
  window.premPaid=()=>paid;

  const FILTERS=[['','None'],['vintage','Vintage'],['warm','Warm'],['cool','Cool'],['bw','Black & white']];
  const FX=[['','None'],['snow','Snow'],['sparkle','Sparkles'],['confetti','Confetti'],['frame','White frame']];
  const STYLES=[['','Plain'],['outline','Outline'],['glow','Glow'],['neon','Neon'],['3d','3D']];

  /* ---- drawing ---- */
  function tint(mode,color,alpha){
    cx.globalCompositeOperation=mode;cx.globalAlpha=alpha;cx.fillStyle=color;cx.fillRect(0,0,W,H);
  }
  function filter(f){
    cx.save();cx.setTransform(1,0,0,1,0,0);
    if(f==='bw')tint('saturation','#808080',1);
    if(f==='warm')tint('soft-light','#ff8a00',.55);
    if(f==='cool')tint('soft-light','#0077ff',.55);
    if(f==='vintage'){tint('saturation','#808080',.45);tint('soft-light','#b07a3c',.8);tint('screen','#2a1a0a',.5)}
    cx.restore();
  }
  const rnd=n=>{const v=Math.sin(n*91.7)*43758.5453;return v-Math.floor(v)};
  function effect(f){
    const t=typeof T==='number'?T:1.5;
    cx.save();cx.setTransform(1,0,0,1,0,0);
    if(f==='frame'){cx.strokeStyle='#fff';cx.lineWidth=56;cx.strokeRect(28,28,W-56,H-56)}
    else for(let i=0;i<(f==='sparkle'?45:110);i++){
      const x=rnd(i+1)*W, fall=(rnd(i+2)*H+t*(120+rnd(i+3)*220))%H;
      if(f==='snow'){
        cx.fillStyle='rgba(255,255,255,.85)';cx.beginPath();cx.arc(x+Math.sin(t+i)*24,fall,4+rnd(i+4)*8,0,7);cx.fill();
      }else if(f==='confetti'){
        cx.save();cx.translate(x,fall);cx.rotate(t*3+i);
        cx.fillStyle=['#ff4f9a','#ffd23f','#3bceac','#6d28d9','#2563eb'][i%5];cx.fillRect(-10,-5,20,10);cx.restore();
      }else{
        const y=rnd(i+2)*H, r=(8+rnd(i+4)*22)*Math.abs(Math.sin(t*2+i));
        cx.fillStyle='#fff6c2';cx.beginPath();
        cx.moveTo(x,y-r);cx.quadraticCurveTo(x,y,x+r,y);cx.quadraticCurveTo(x,y,x,y+r);
        cx.quadraticCurveTo(x,y,x-r,y);cx.quadraticCurveTo(x,y,x,y-r);cx.fill();
      }
    }
    cx.restore();
  }
  const base=window.draw;
  window.draw=function(clean){
    base(clean);
    if(st.filter)filter(st.filter);
    if(st.fx)effect(st.fx);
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

  /* ---- what gets downloaded: full size for members, 720p with a mark for free ---- */
  window.exportCanvas=function(){
    if(paid)return {canvas:cv,copy(){}};
    const c=document.createElement('canvas');c.width=720;c.height=1280;
    const g=c.getContext('2d');
    const copy=()=>{
      g.drawImage(cv,0,0,720,1280);
      g.save();g.font='700 30px system-ui,sans-serif';g.textAlign='right';g.textBaseline='bottom';
      g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=8;g.fillStyle='rgba(255,255,255,.85)';
      g.fillText('TemplateWing.com',696,1256);g.restore();
    };
    copy();
    return {canvas:c,copy};
  };

  /* ---- the Premium panel ---- */
  function upsell(){
    openSheet('<h3>'+CROWN+' Pro feature</h3><p class="muted">Upgrade to use premium filters, effects and text styles, and to download in full HD with no watermark.</p>'
      +'<a class="wide dark" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="/pricing" target="_blank" rel="noopener">See plans</a>'
      +'<button class="wide" onclick="closeSheet()">Not now</button>');
  }
  function group(title,kind,list,on){
    return '<p style="margin:14px 0 6px;font-weight:700">'+title+'</p><div class="chips">'+list.map(o=>
      '<button class="chip'+(on===o[0]?' on':'')+'" data-prem="'+kind+'" data-v="'+o[0]+'">'+(o[0]?CROWN+' ':'')+o[1]+'</button>').join('')+'</div>';
  }
  function open(){
    const l=layer(sel), text=l&&l.type==='text';
    openSheet('<h3>'+CROWN+' Premium tools</h3>'
      +group('Filters','filter',FILTERS,st.filter||'')
      +group('Effects','fx',FX,st.fx||'')
      +(text?group('Text style','style',STYLES,l.style||''):'<p class="muted" style="margin-top:14px">Tap a text on your design first to see text styles.</p>')
      +'<button class="wide dark" onclick="closeSheet()">Done</button>');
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
    btn.innerHTML='<b>'+CROWN+'</b><span>Premium</span>';
    btn.onclick=()=>{if(raf)stop();open()};
    rail.append(btn);
  }
})();
