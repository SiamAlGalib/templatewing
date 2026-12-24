(function(){
  var css=document.createElement('style');
  css.textContent=
  '#mediaPanel{position:fixed;z-index:90;background:#202024;color:#fff;display:none;box-sizing:border-box;font-family:inherit}'+
  '@media(min-width:900px){#mediaPanel{left:88px;top:56px;bottom:0;width:312px;border-right:1px solid #2c2c31}}'+
  '@media(max-width:899px){#mediaPanel{left:0;right:0;bottom:0;height:60vh}}'+
  '#mediaPanel .mcard{height:100%;display:flex;flex-direction:column;padding:14px;box-sizing:border-box}'+
  '#mediaPanel .mcard.drag{outline:2px dashed #2f6bff;outline-offset:-6px}'+
  '#mediaPanel .mhead{display:flex;align-items:center;gap:8px;margin-bottom:10px}'+
  '#mediaPanel .mhead h3{margin:0;font-size:16px;color:#fff;flex:1}'+
  '#mediaPanel .mhead span{font-size:12px;color:#ffffff99}'+
  '#mediaPanel .mhead button{border:0;background:transparent;color:#ffffff99;font-size:14px;cursor:pointer}'+
  '#mediaPanel .mgrid{flex:1;overflow:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start}'+
  '#mediaPanel .mit{position:relative;cursor:grab;touch-action:none;user-select:none}'+
  '#mediaPanel .mth{height:96px;border-radius:8px;overflow:hidden;background:#2c2c31}'+
  '#mediaPanel .mth img{width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}'+
  '#mediaPanel .mx{position:absolute;top:4px;right:4px;width:20px;height:20px;border:0;border-radius:50%;background:#000a;color:#fff;cursor:pointer;line-height:20px;padding:0}'+
  '#mediaPanel .mbar{padding-top:10px}'+
  '#mediaPanel .mbar button{width:100%;padding:11px;border:0;border-radius:10px;background:#2f6bff;color:#fff;font-weight:700;cursor:pointer}'+
  '#mediaPanel .mempty{grid-column:1/3;color:#ffffff88;font-size:13px;padding:20px 0;text-align:center}';
  document.head.appendChild(css);

  var uploads=window.myUploads=[];
  var inp=document.createElement('input');
  inp.type='file';inp.accept='image/*';inp.multiple=true;inp.style.display='none';
  document.body.appendChild(inp);
  inp.onchange=function(){Array.prototype.forEach.call(inp.files,mediaAdd);inp.value=''};

  window.mediaPick=function(){inp.click()};
  window.mediaAdd=function(f){
    if(!f||!/^image\//.test(f.type))return;
    uploads.push({id:'mu'+Date.now()+Math.random().toString(36).slice(2,6),file:f,url:URL.createObjectURL(f)});
    mediaRender();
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
      d.innerHTML='<div class="mth"><img src="'+u.url+'" alt=""></div><button type="button" class="mx" title="Remove">\u2715</button>';
      d.querySelector('.mx').onclick=function(ev){
        ev.stopPropagation();
        uploads.splice(uploads.indexOf(u),1);mediaRender();
      };
      g.appendChild(d);
    });
  };
  window.openMedia=function(){
    var p=document.getElementById('mediaPanel');
    if(!p){
      p=document.createElement('div');p.id='mediaPanel';
      var d=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
      p.innerHTML='<div class="mcard" id="mcard"><div class="mhead"><h3>Media</h3><span>'+d+'</span><button type="button" id="mclose" title="Close">\u2715</button></div><div id="mediaGrid" class="mgrid"></div><div class="mbar"><button type="button" onclick="mediaPick()">Upload photos</button></div></div>';
      document.body.appendChild(p);
      document.getElementById('mclose').onclick=function(){p.style.display='none'};
      var c=document.getElementById('mcard');
      c.ondragover=function(ev){ev.preventDefault();c.classList.add('drag')};
      c.ondragleave=function(){c.classList.remove('drag')};
      c.ondrop=function(ev){ev.preventDefault();c.classList.remove('drag');Array.prototype.forEach.call(ev.dataTransfer.files,mediaAdd)};
      var rail=document.getElementById('rail');
      if(rail)rail.addEventListener('click',function(ev){var b=ev.target.closest('button');if(b&&!/openMedia/.test(b.getAttribute('onclick')||''))p.style.display='none'},true);
    }
    try{closeSheet()}catch(e){}
    p.style.display='block';
    mediaRender();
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
    if(!l){toast('Drop the photo on a photo slot');return}
    if(!u)return;
    setPhoto(l,u.file);sel=l.id;draw();ui();toast('Photo placed');
  },true);
})();
/* mediaStrip */
(function(){
  var s=document.createElement('style');
  s.textContent='@media(max-width:899px){'+
  '#mediaPanel{top:auto!important;bottom:0!important;left:0!important;right:0!important;height:170px!important;box-shadow:0 -6px 20px rgba(0,0,0,.45)}'+
  '#mediaPanel .mcard{padding:8px 12px!important}'+
  '#mediaPanel .mgrid{display:flex!important;overflow-x:auto!important;overflow-y:hidden!important;gap:8px!important}'+
  '#mediaPanel .mit{flex:0 0 84px!important}'+
  '#mediaPanel .mth{height:68px!important}'+
  '#mediaPanel .mempty{flex:1!important;padding:12px 0!important}'+
  '#mediaPanel .mbar{padding-top:6px!important}'+
  '#mediaPanel .mbar button{padding:8px!important}'+
  '}';
  document.head.appendChild(s);
})();
