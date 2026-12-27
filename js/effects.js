/* Effects menu: animated overlays, saved with the template like any other layer */
(function(){
  const LIST=[['snow','❄️','Snowfall',140],['fireworks','🎆','Fireworks',0],['confetti','🎊','Confetti',120],
    ['hearts','💖','Falling hearts',34],['rain','🌧️','Rain',170],['sparkles','✨','Sparkles',60],
    ['bubbles','🫧','Bubbles',40],['petals','🌸','Petals',45],['balloons','🎈','Balloons',14],['fireflies','🌟','Fireflies',45]];
  const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  const wrap=(v,m)=>((v%m)+m)%m;
  const COL=['#ef4444','#f59e0b','#22c55e','#3b82f6','#ec4899','#8b5cf6'];
  const dot=(r,c)=>{cx.fillStyle=c;cx.beginPath();cx.arc(0,0,r,0,6.2832);cx.fill()};

  function paint(kind,count,t){
    for(let i=0;i<count;i++){
      const a=rnd(i+1),b=rnd(i+101),c=rnd(i+201),col=COL[i%COL.length];
      let x=a*W,y=wrap(b*(H+200)+t*(90+c*120),H+200)-100;
      cx.save();
      if(kind==='snow'){cx.translate(x+Math.sin(t+i)*30,y);dot(3+c*c*9,'rgba(255,255,255,.9)')}
      else if(kind==='rain'){y=wrap(b*H+t*(1300+c*500),H+100)-50;cx.strokeStyle='rgba(200,225,255,.6)';cx.lineWidth=2+c*2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-8,y+40+c*30);cx.stroke()}
      else if(kind==='confetti'){y=wrap(b*(H+200)+t*(220+c*220),H+200)-100;cx.translate(x+Math.sin(t*2+i)*40,y);cx.rotate(t*3+i);cx.scale(1,Math.cos(t*5+i));cx.fillStyle=col;cx.fillRect(-9,-15,18,30)}
      else if(kind==='hearts'){cx.translate(x+Math.sin(t*1.5+i)*40,y);cx.rotate(Math.sin(t+i)*.3);const z=30+c*45;cx.fillStyle=i%2?'#ff5c8f':'#ff9ccb';cx.beginPath();cx.moveTo(0,z*.4);cx.bezierCurveTo(-z*.75,-z*.05,-z*.3,-z*.6,0,-z*.18);cx.bezierCurveTo(z*.3,-z*.6,z*.75,-z*.05,0,z*.4);cx.fill()}
      else if(kind==='petals'){cx.translate(x+Math.sin(t+i)*80,y);cx.rotate(t*1.5+i);cx.fillStyle=i%2?'#ffc2d4':'#ff9ab8';cx.beginPath();cx.ellipse(0,0,10+c*8,20+c*12,0,0,6.2832);cx.fill()}
      else if(kind==='bubbles'){y=H+100-wrap(b*(H+200)+t*(100+c*140),H+200);cx.translate(x+Math.sin(t*2+i)*25,y);const r=12+c*38;dot(r,'rgba(255,255,255,.15)');cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=3;cx.stroke();cx.translate(-r*.35,-r*.35);dot(r*.16,'#fff')}
      else if(kind==='balloons'){y=H+200-wrap(b*(H+400)+t*(130+c*90),H+400);cx.translate(x+Math.sin(t+i)*30,y);cx.strokeStyle='rgba(120,120,120,.8)';cx.lineWidth=2;cx.beginPath();cx.moveTo(0,65);cx.quadraticCurveTo(20,110,0,160);cx.stroke();cx.fillStyle=col;cx.beginPath();cx.ellipse(0,0,50,65,0,0,6.2832);cx.fill();cx.translate(-18,-24);dot(10,'rgba(255,255,255,.5)')}
      else if(kind==='sparkles'){cx.translate(x,b*H);cx.globalAlpha=Math.max(0,Math.sin(t*3+i*2));const r=12+c*28;cx.fillStyle='#fff7c2';cx.shadowColor='#ffd76a';cx.shadowBlur=18;cx.beginPath();cx.moveTo(0,-r);[[r,0],[0,r],[-r,0],[0,-r]].forEach(p=>cx.quadraticCurveTo(0,0,p[0],p[1]));cx.fill()}
      else{cx.translate(x+Math.sin(t*.7+i)*60,b*H+Math.cos(t*.5+i*2)*60);cx.globalAlpha=.4+.6*Math.abs(Math.sin(t*2+i));cx.shadowColor='#d9ff6a';cx.shadowBlur=24;dot(4+c*5,'#f4ffb0')}
      cx.restore();
    }
  }

  const active=()=>st.layers.filter(l=>l.effect&&l.effect!=='fireworks');
  const baseBox=window.box;
  window.box=l=>l.effect?{w:0,h:0}:baseBox(l);
  const baseDraw=draw;
  draw=function(clean){
    const r=baseDraw.apply(this,arguments);
    const t=T===null?performance.now()/1000:T;
    active().forEach(l=>{const e=LIST.find(x=>x[0]===l.effect);if(e)paint(e[0],e[3],t)});
    return r;
  };
  /* live preview; fxTick tells autosave not to restart on every frame */
  let last=0;
  (function tick(ts){
    if(ts-last>33&&T===null&&!document.hidden&&active().length){last=ts;window.fxTick=true;try{draw()}finally{window.fxTick=false}}
    requestAnimationFrame(tick);
  })(0);

  window.toggleEffect=function(k){
    const had=st.layers.some(l=>l.effect===k);
    if(had)st.layers=st.layers.filter(l=>l.effect!==k);
    else{
      const l={id:uid++,type:'sticker',effect:k,text:LIST.find(x=>x[0]===k)[2],emoji:'',x:W/2,y:H/2,rot:0,size:120,editable:false,anim:'none',at:0};
      if(k==='fireworks')l.fw=true;
      st.layers.push(l);
    }
    sel=null;ui();draw();openEffects();
  };
  window.openEffects=function(){
    openSheet('<h3>Effects</h3><p class="muted">Tap to add. Tap again to remove.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
      +LIST.map(e=>{const on=st.layers.some(l=>l.effect===e[0]);return '<button class="wide'+(on?' dark':'')+'" style="margin:0" aria-pressed="'+on+'" onclick="toggleEffect(\''+e[0]+'\')">'+e[1]+' '+e[2]+(on?' ✓':'')+'</button>'}).join('')+'</div>');
  };

  if(!new URLSearchParams(location.search).get('t')){
    const b=document.createElement('button');
    b.type='button';b.onclick=openEffects;
    b.innerHTML='<b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v5M16.5 18.5h5"/></svg></b><span>Effects</span>';
    document.querySelector('#rail [onclick="openStickers()"]').after(b);
  }
})();
