/* Click the empty background to edit it (like Canva): replace photo, colour, gradient, zoom, drag to reposition */
(function(){
  var css=document.createElement('style');
  css.textContent='#cv.bgsel{outline:3px solid #6366f1;outline-offset:-3px}#cv.bgsel.bgimg{cursor:grab}#cv.bgdrag{cursor:grabbing!important}'+
    '#bgx{margin-top:14px;padding-top:12px;border-top:1px solid rgba(128,128,128,.3)}'+
    '#bgx label{display:block;font-size:12px;margin:8px 0 4px;opacity:.75}'+
    '#bgx input[type=range]{width:100%}#bgx .sws{margin-top:6px}#bgx p{margin:0 0 8px;font-size:12px;opacity:.75}';
  document.head.appendChild(css);

  var cvEl=document.getElementById('cv'),drag=null,rq=0;
  var GR=['linear-gradient(160deg,#f6a6cf,#a86fb0)','linear-gradient(180deg,#ffd6e7,#ff8fb8)','linear-gradient(135deg,#1d2a5a,#6b7fd6)',
          'linear-gradient(160deg,#fff2cc,#ffb88a)','linear-gradient(180deg,#10241f,#3f8c6f)','linear-gradient(160deg,#1a1a1f,#4a3f5c)'];

  function mark(on){cvEl.classList.toggle('bgsel',!!on);cvEl.classList.toggle('bgimg',!!on&&!!st.bgImg)}
  function redraw(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;draw()})}

  /* tap on empty canvas = select background */
  cvEl.addEventListener('pointerdown',function(e){
    if(raf)return;
    if(!e.isPrimary){drag=null;return}
    var p=pt(e),h=st.layers.slice().reverse().find(function(l){return hit(l,p[0],p[1])});
    if(h){mark(false);drag=null;return}
    mark(true);
    drag={sx:p[0],sy:p[1],ox:st.bgX||0,oy:st.bgY||0,moved:false};
  },true);

  cvEl.addEventListener('pointermove',function(e){
    if(!drag||!e.isPrimary)return;
    var p=pt(e),dx=p[0]-drag.sx,dy=p[1]-drag.sy;
    if(Math.hypot(dx,dy)>8)drag.moved=true;
    if(drag.moved&&st.bgImg){
      st.bgX=drag.ox+dx;st.bgY=drag.oy+dy;
      cvEl.classList.add('bgdrag');redraw();
    }
  });
  function end(e){
    cvEl.classList.remove('bgdrag');
    if(drag&&!drag.moved&&e.type==='pointerup')openBg();
    drag=null;
  }
  cvEl.addEventListener('pointerup',end);
  cvEl.addEventListener('pointercancel',end);

  /* stage or layer selection clears the background outline */
  document.getElementById('stage').addEventListener('pointerdown',function(e){if(e.target.id==='stage')mark(false)});

  /* extra controls inside the existing Background sheet */
  var baseOpen=window.openBg;
  window.openBg=function(){
    baseOpen();
    var card=document.getElementById('card');if(!card)return;
    mark(true);
    var first=card.querySelector('button.wide.dark');
    if(first&&st.bgImg)first.textContent='Replace background photo';
    var box=document.createElement('div');box.id='bgx';
    var html='<p>'+(st.bgImg?'Tap Move photo, then drag the empty background.':'Tap a colour, gradient or add a photo.')+'</p><div class="sws">'+
      GR.map(function(g){return '<button class="sw" data-g="'+g+'" style="background:'+g+'" aria-label="Gradient"></button>'}).join('')+'</div>';
    if(st.bgImg&&!(window.frameOn&&frameOn()))
      html+='<label for="bgz">Zoom</label><input id="bgz" type="range" min="1" max="3" step="0.01" value="'+(st.bgZ||1)+'">'+
            '<button class="wide dark" id="bgmv" style="margin-top:8px">Move photo</button>'+
            '<button class="wide" id="bgrs" style="margin-top:8px">Reset position</button>';
    box.innerHTML=html;card.appendChild(box);
    box.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){setBg(b.getAttribute('data-g'),true);mark(true)}});
    var z=document.getElementById('bgz');
    if(z)z.oninput=function(){st.bgZ=parseFloat(z.value);redraw()};
    var mv=document.getElementById('bgmv');
    if(mv)mv.onclick=function(){closeSheet();mark(true);toast('Drag the background to move the photo')};
    var r=document.getElementById('bgrs');
    if(r)r.onclick=function(){st.bgZ=1;st.bgX=0;st.bgY=0;if(z)z.value=1;draw()};
  };
  var baseSet=window.setBgImg;
  window.setBgImg=function(u){st.bgZ=1;st.bgX=0;st.bgY=0;baseSet(u);mark(true)};
})();
