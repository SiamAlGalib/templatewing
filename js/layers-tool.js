(function(){
  var css=document.createElement('style');
  var P='html body #mediaPanel';
  css.textContent=[
  '#mediaPanel{position:fixed;z-index:90;display:none;box-sizing:border-box;font-family:Inter,system-ui,sans-serif}',
  '@media(min-width:900px){#mediaPanel{left:88px;top:56px;bottom:0;width:312px}}',
  '@media(max-width:899px){#mediaPanel{left:0;right:0;bottom:0;height:60vh}}',
  P+'{background:#fff;color:#172033;color-scheme:light;border:1px solid #e5e7eb;border-radius:20px;box-shadow:0 12px 36px rgba(17,24,39,.12)}',
  P+' .mcard{height:100%;display:flex;flex-direction:column;padding:18px;box-sizing:border-box;overflow:auto}',
  P+' .mhead{display:flex;align-items:center;gap:8px;margin-bottom:12px}',
  P+' .mhead h3{margin:0;font-size:18px;font-weight:800;color:#172033 !important;flex:1}',
  P+' .mhead span{font-size:12px;color:#64708a}',
  P+' .mhead button{width:32px;height:32px;border:0;background:transparent;color:#64708a;font-size:14px;cursor:pointer}',
  P+' .mu{flex:none;padding:18px 14px;border:2px dashed #9db0f0;border-radius:16px;background:#f5f7ff;text-align:center;cursor:pointer}',
  P+' .mu:hover,'+P+' .mcard.drag .mu{border-color:#3157e0;background:#e8edff}',
  P+' .mu-ic{width:46px;height:46px;margin:0 auto 10px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#e2e8ff;color:#3157e0}',
  P+' .mu-ic svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
  P+' .mu b{display:block;font-size:15px}',
  P+' .mu small{display:block;margin:4px 0 12px;font-size:12px;color:#64708a}',
  P+' .mu button{padding:10px 24px;border:0;border-radius:11px;background:#3157e0;color:#fff;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}',
  P+' .mu progress{display:block;width:100%;height:8px;margin-top:12px;accent-color:#3157e0}',
  P+' .mu [hidden]{display:none}',
  P+' .mu-err{margin:8px 0 0;font-size:12.5px;color:#b91c1c;overflow-wrap:anywhere}',
  P+' .mu-err:empty{display:none}',
  P+' .mu-title{margin:16px 0 10px;font-size:13px;font-weight:700}',
  P+' .mgrid{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start}',
  P+' .mit{position:relative;cursor:grab;touch-action:none;user-select:none}',
  P+' .mth{height:100px;border-radius:12px;overflow:hidden;background:#f2f4f9}',
  P+' .mth img{width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}',
  P+' .mx{position:absolute;top:6px;right:6px;width:28px;height:28px;border:0;border-radius:50%;background:#172033cc;color:#fff;cursor:pointer;line-height:28px;padding:0}',
  P+' .mbar{flex:none;padding-top:10px}',
  P+' .mbar>button:first-child{display:none}',
  P+' .mbar .mcloud{margin:0}',
  P+' .mbar .mcloud button{width:100%;padding:11px;border:0;border-radius:11px;background:#f2f4f9;color:#172033;font-weight:700;cursor:pointer}',
  P+' .mempty{grid-column:1/3;font-size:13px;color:#64708a;padding:16px 0;text-align:center}'
  ].join('');
  document.head.appendChild(css);

  var uploads=window.myUploads=[];
  var inp=document.createElement('input');
  inp.type='file';inp.accept='image/*';inp.multiple=true;inp.style.display='none';
  document.body.appendChild(inp);
  inp.onchange=function(){Array.prototype.forEach.call(inp.files,mediaAdd);inp.value=''};

  window.mediaPick=function(){inp.click()};
  /* progress and error messages shown inside the upload area */
  var total=0,done=0,failed=[];
  function status(){
    var a=document.querySelector('#mediaPanel .mu');if(!a)return;
    var busy=done<total,bar=a.querySelector('progress');
    bar.hidden=!busy;bar.max=total||1;bar.value=done;
    a.querySelector('b').textContent=busy?'Adding photo '+(done+1)+' of '+total:'Drop photos here';
    a.querySelector('.mu-err').textContent=failed.length?'Could not add '+failed.join(', ')+'. Use a JPG, PNG, WebP or GIF image.':'';
  }
  window.mediaAdd=function(f){
    if(!f)return;
    if(done===total){total=done=0;failed=[]}
    total++;
    function finish(ok){done++;if(!ok)failed.push(f.name||'a file');status()}
    if(!/^image\//.test(f.type)){finish(false);return}
    var item={id:'mu'+Date.now()+Math.random().toString(36).slice(2,6),file:f,url:URL.createObjectURL(f)};
    uploads.push(item);
    mediaRender();status();
    var test=new Image();
    test.onload=function(){finish(true)};
    test.onerror=function(){
      var i=uploads.indexOf(item);
      if(i>-1){uploads.splice(i,1);URL.revokeObjectURL(item.url);mediaRender()}
      finish(false);
    };
    test.src=item.url;
  };
  function byId(id){return uploads.find(function(u){return u.id===id})}
  window.mediaUse=function(id){
    var u=byId(id);if(!u)return;
    var ps=st.layers.filter(function(l){return l.type==='photo'&&!l.hidden});
    var l=ps.find(function(x){return x.id===sel})||ps.find(function(x){return !x.src})||ps[0];
    if(!l){toast('No photo slot in this template');return}
    setPhoto(l,u.file);sel=l.id;draw();ui();toast('Photo placed');
  };
  window.mediaRender=function(){
    var g=document.getElementById('mediaGrid');if(!g)return;
    g.innerHTML='';
    if(!uploads.length){g.innerHTML='<div class="mempty">No photos yet. Upload some, then drag them onto a slot.</div>';return}
    uploads.forEach(function(u){
      var d=document.createElement('div');d.className='mit';d.setAttribute('data-id',u.id);
      d.innerHTML='<div class="mth"><img src="'+u.url+'" alt=""></div><button type="button" class="mx" title="Remove" aria-label="Remove photo">\u2715</button>';
      d.querySelector('.mx').onclick=function(ev){
        ev.stopPropagation();
        uploads.splice(uploads.indexOf(u),1);mediaRender();
      };
      g.appendChild(d);
    });
  };
  function setMediaPanelOpen(open){
    var panel=document.getElementById('panel');
    var sheet=document.getElementById('sheet');
    var p=document.getElementById('mediaPanel');
    if(open){
      // Close the currently active tool sheet before showing Media.
      if(sheet){
        sheet.hidden=true;
        sheet.style.setProperty('display','none','important');
      }
      if(panel)panel.style.setProperty('visibility','hidden','important');
    }else{
      // Leave other tool sheets closed; the next tool click opens its own sheet.
      if(sheet){
        sheet.hidden=true;
        sheet.style.removeProperty('display');
      }
      if(panel){
        panel.style.removeProperty('visibility');
      }
    }
    if(p)p.style.display=open?'block':'none';
  }
  window.openMedia=function(){
    var p=document.getElementById('mediaPanel');
    if(!p){
      p=document.createElement('div');p.id='mediaPanel';
      var d=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
      p.innerHTML='<div class="mcard" id="mcard"><div class="mhead"><h3>Media</h3><span>'+d+'</span><button type="button" id="mclose" title="Close" aria-label="Close">\u2715</button></div>'
        +'<div class="mu"><div class="mu-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"/></svg></div>'
        +'<b role="status">Drop photos here</b><small>or choose them from your device</small><button type="button">Upload photos</button>'
        +'<progress hidden aria-label="Adding photos"></progress><p class="mu-err" role="alert"></p></div>'
        +'<div class="mu-title">Your uploads</div><div id="mediaGrid" class="mgrid"></div><div class="mbar"><button type="button" onclick="mediaPick()">Upload photos</button></div></div>';
      document.body.appendChild(p);
      document.getElementById('mclose').onclick=function(){setMediaPanelOpen(false)};
      var c=document.getElementById('mcard');
      p.querySelector('.mu').onclick=mediaPick;
      c.ondragover=function(ev){if(Array.prototype.indexOf.call(ev.dataTransfer.types,'Files')<0)return;ev.preventDefault();c.classList.add('drag')};
      c.ondragleave=function(ev){if(!c.contains(ev.relatedTarget))c.classList.remove('drag')};
      c.ondrop=function(ev){ev.preventDefault();ev.stopPropagation();c.classList.remove('drag');Array.prototype.forEach.call(ev.dataTransfer.files,mediaAdd)};
      var rail=document.getElementById('rail');
      if(rail)rail.addEventListener('click',function(ev){var b=ev.target.closest('button');if(b&&!/openMedia/.test(b.getAttribute('onclick')||''))setMediaPanelOpen(false)},true);
    }
    try{closeSheet()}catch(e){}
    setMediaPanelOpen(true);
    mediaRender();status();
  };

  /* drag a thumbnail onto a photo slot */
  var hl=null,ghost=null,down=null,moved=false,justDragged=false;
  function cv(){return document.getElementById('cv')}
  function toWorld(ev){
    var c=cv();if(!c)return null;
    var r=c.getBoundingClientRect();
    if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)return null;
    var s=r.width/W;
    return{x:(ev.clientX-r.left)/s,y:(ev.clientY-r.top)/s,s:s,r:r};
  }
  function ang(l){var a=l.rot||0;return Math.abs(a)>6.3?a*Math.PI/180:a}
  function hit(p){
    for(var i=st.layers.length-1;i>=0;i--){
      var l=st.layers[i];
      if(l.type!=='photo'||l.hidden)continue;
      var a=-ang(l),dx=p.x-l.x,dy=p.y-l.y;
      var lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
      if(Math.abs(lx)<=l.w/2&&Math.abs(ly)<=l.h/2)return l;
    }
    return null;
  }
  function showHl(l,p){
    if(!hl){hl=document.createElement('div');hl.style.cssText='position:fixed;pointer-events:none;z-index:99;border:3px solid #2f6bff;background:rgba(47,107,255,.2);border-radius:8px;box-sizing:border-box;display:none';document.body.appendChild(hl)}
    if(!l||!p){hl.style.display='none';return}
    hl.style.display='block';
    hl.style.width=l.w*p.s+'px';hl.style.height=l.h*p.s+'px';
    hl.style.left=(p.r.left+l.x*p.s-l.w*p.s/2)+'px';
    hl.style.top=(p.r.top+l.y*p.s-l.h*p.s/2)+'px';
    hl.style.transform='rotate('+ang(l)+'rad)';
  }
  document.addEventListener('pointerdown',function(e){
    if(e.button!==0)return;
    var it=e.target.closest&&e.target.closest('#mediaGrid .mit');
    if(!it||e.target.closest('.mx'))return;
    down={it:it,x:e.clientX,y:e.clientY};moved=false;
  },true);
  document.addEventListener('pointermove',function(e){
    if(!down)return;
    if(!moved){
      if(Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y)<8)return;
      moved=true;
      var img=down.it.querySelector('img');
      ghost=document.createElement('img');ghost.src=img?img.src:'';
      ghost.style.cssText='position:fixed;pointer-events:none;z-index:100;width:90px;height:90px;object-fit:cover;border-radius:8px;opacity:.85;box-shadow:0 8px 24px rgba(0,0,0,.5)';
      document.body.appendChild(ghost);
      document.body.style.userSelect='none';
    }
    ghost.style.left=(e.clientX-45)+'px';ghost.style.top=(e.clientY-45)+'px';
    var p=toWorld(e);showHl(p?hit(p):null,p);
  },true);
  document.addEventListener('pointerup',function(e){
    if(!down)return;
    var it=down.it,was=moved;
    down=null;moved=false;
    document.body.style.userSelect='';
    if(ghost){ghost.remove();ghost=null}
    showHl(null);
    if(!was){mediaUse(it.getAttribute('data-id'));return}
    justDragged=true;setTimeout(function(){justDragged=false},50);
    var p=toWorld(e);if(!p)return;
    var l=hit(p),u=byId(it.getAttribute('data-id'));
    if(!u)return;
    if(!l){readImg(u.file,window.setBgImg);return}
    setPhoto(l,u.file);sel=l.id;draw();ui();toast('Photo placed');
  },true);
})();
/* drag stickers from the list onto the canvas, and image files from the computer */
(function(){
  var down=null,ghost=null,dragged=false;
  function at(e){
    var c=document.getElementById('cv'),r=c.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return null;
    return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];
  }
  function end(){if(ghost){ghost.remove();ghost=null}down=null;document.getElementById('sheet').style.opacity=''}
  document.addEventListener('pointerdown',function(e){
    dragged=false;
    if(e.button!==0||e.pointerType==='touch')return;
    var b=e.target.closest&&e.target.closest('#card .emo button, #card button[onclick^="add"]');
    if(b)down={b:b,x:e.clientX,y:e.clientY};
  },true);
  document.addEventListener('pointermove',function(e){
    if(!down)return;
    if(!ghost){
      if(Math.hypot(e.clientX-down.x,e.clientY-down.y)<8)return;
      ghost=down.b.cloneNode(true);ghost.removeAttribute('onclick');
      ghost.style.cssText='position:fixed;z-index:2000;pointer-events:none;width:64px;height:64px;font-size:40px;background:none;border:0';
      document.body.appendChild(ghost);
      document.getElementById('sheet').style.opacity='.25';
    }
    ghost.style.left=(e.clientX-32)+'px';ghost.style.top=(e.clientY-32)+'px';
  },true);
  document.addEventListener('pointerup',function(e){
    if(!down)return;
    if(!ghost){down=null;return}
    var b=down.b,p=at(e);end();dragged=true;
    if(!p)return;
    var old=st.layers.map(function(l){return l.id}),tries=0;
    dragged=false;b.click();dragged=true;
    (function place(){
      var n=st.layers.find(function(l){return old.indexOf(l.id)<0});
      if(!n){if(++tries<40)setTimeout(place,50);return}
      n.x=p[0];n.y=p[1];sel=n.id;draw();ui();
    })();
  },true);
  /* the click that follows a drag must not add a second sticker */
  document.addEventListener('click',function(e){if(dragged){dragged=false;e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('pointercancel',end,true);
  document.addEventListener('dragstart',function(e){if(e.target.closest&&e.target.closest('#card'))e.preventDefault()},true);
  var stage=document.getElementById('stage');
  stage.addEventListener('dragover',function(e){e.preventDefault()});
  stage.addEventListener('drop',function(e){
    e.preventDefault();
    var f=e.dataTransfer.files[0],p=at(e);if(!f||!p||f.type.indexOf('image/'))return;
    var l=st.layers.slice().reverse().find(function(x){return x.type==='photo'&&!x.hidden&&hit(x,p[0],p[1])});
    if(l){setPhoto(l,f);sel=l.id;draw();ui()}else readImg(f,window.setBgImg);
  });
})();
/* mediaStrip: phones */
(function(){
  var s=document.createElement('style'),P='html body #mediaPanel';
  s.textContent='@media(max-width:899px){'+
  P+'{height:60vh;border-radius:20px 20px 0 0}'+
  P+' .mcard{padding:12px}'+
  P+' .mu{padding:12px}'+
  P+' .mu-ic{display:none}'+
  P+' .mbar{padding-top:8px}'+
  P+' .mbar .mcloud{display:flex}'+
  '}';
  document.head.appendChild(s);
})();
