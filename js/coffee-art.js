// Hand-drawn fonts and doodles used by the Coffee Journal layout.
(function(){
  var F=[['TW Brush','kaushan-script-latin-400','Brush'],['TW Hand','caveat-latin-700','Handwritten'],['TW Clean','poppins-latin-400','Clean']];
  var css=document.createElement('style');
  // The wide weight range stops the canvas from adding fake bold to these faces.
  css.textContent=F.map(function(f){return "@font-face{font-family:'"+f[0]+"';src:url(assets/fonts/"+f[1]+"-normal.woff2) format('woff2');font-weight:100 900;font-display:swap}"}).join('');
  document.head.appendChild(css);
  F.forEach(function(f){FONTS.push({n:f[2],f:"'"+f[0]+"', cursive"})});
  // Canvas text does not trigger a font download by itself, so load now and redraw.
  Promise.all(F.map(function(f){return document.fonts.load("700 40px '"+f[0]+"'")})).then(function(){draw()});

  function path(d){cx.stroke(new Path2D(d))}
  // Each shape is drawn in a 100-wide box centred on 0,0.
  var ART={
    cup:function(){
      path('M-40 -4 C-40 28 -24 38 -6 38 C14 38 28 26 28 -4');
      cx.beginPath();cx.ellipse(-6,-4,34,8,0,0,6.2832);cx.stroke();
      path('M28 4 C50 -2 50 24 23 25');
      path('M-38 34 C-46 48 34 50 30 34');
      path('M-8 -18 C-20 -28 4 -34 -6 -46');
      path('M6 -20 C-2 -28 14 -30 10 -38');
    },
    rays:function(){path('M-40 14 L-8 12 M-22 -34 L2 -10')},
    rays2:function(){path('M-34 -6 L-12 16 M6 -34 L14 -4')},
    swoosh:function(){path('M-48 6 C-18 -3 16 -6 48 -5')},
    heart:function(){path('M0 38 C-16 22 -40 4 -36 -18 C-32 -40 -6 -36 0 -14 C8 -38 36 -38 38 -16 C40 4 16 22 0 38')},
    pill:function(){
      cx.beginPath();cx.roundRect(-21.8,-3.8,43.6,7.6,3.8);cx.stroke();
      path('M-50 0 L-26 0 M26 0 L50 0');
    }
  };
  window.drawArt=function(l){
    var a=ART[l.art];if(!a)return;
    cx.save();cx.scale(l.size/100,l.size/100);
    cx.strokeStyle=l.color||'#ffffff';cx.lineCap='round';cx.lineJoin='round';
    cx.lineWidth=(l.lw||7)*100/l.size;
    a();cx.restore();
  };
})();
