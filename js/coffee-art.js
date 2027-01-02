// Hand-drawn fonts and doodles used by the Coffee Journal, Fresh From The Kitchen, Fashion Lookbook, Time To Travel, Meme Check-In, Leg Day and Behind The Scenes layouts.
(function(){
  var F=[['TW Brush','kaushan-script-latin-400','Brush'],['TW Hand','caveat-latin-700','Handwritten'],['TW Clean','poppins-latin-400','Clean'],['TW Fun','chewy-latin-400','Playful'],['TW Heavy','montserrat-latin-800italic','Heavy italic'],['TW Tall','oswald-latin-500','Tall'],['TW Sans Bold','inter-tight-latin-800','Bold sans'],['TW Sans','inter-tight-latin-500','Sans'],['TW Elegant','cormorant-garamond-latin-500italic','Elegant italic']];
  var css=document.createElement('style');
  // The wide weight range stops the canvas from adding fake bold to these faces.
  css.textContent=F.map(function(f){return "@font-face{font-family:'"+f[0]+"';src:url(assets/fonts/"+f[1]+"-normal.woff2) format('woff2');font-weight:100 900;font-display:swap}"}).join('');
  document.head.appendChild(css);
  F.forEach(function(f){FONTS.push({n:f[2],f:"'"+f[0]+"', cursive"})});
  // Canvas text does not trigger a font download by itself, so load now and redraw.
  Promise.all(F.map(function(f){return document.fonts.load("700 40px '"+f[0]+"'")})).then(function(){draw()});

  function path(d){cx.stroke(new Path2D(d))}
  function fill(d,c){cx.fillStyle=c;cx.fill(new Path2D(d))}
  function dot(x,y,r,c){cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.fill()}
  function shine(x,y,r,a,b){var g=cx.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  function leaf(x,y,s,turn){
    cx.save();cx.translate(x,y);cx.rotate(turn);cx.scale(s/100,s/100);
    var g=cx.createLinearGradient(-50,-20,50,20);g.addColorStop(0,'#2f5e1c');g.addColorStop(1,'#7cae3a');
    fill('M-50 0 C-28 -34 18 -34 50 0 C18 34 -28 34 -50 0Z',g);
    cx.strokeStyle='rgba(210,235,160,.55)';cx.lineWidth=1.6;
    path('M-46 0 L42 0 M-22 0 L-6 -16 M-22 0 L-6 16 M2 0 L20 -14 M2 0 L20 14');
    cx.restore();
  }
  var PLANE='M0 -50 C5 -50 7 -43 7 -36 L7 -12 L48 12 L48 21 L7 9 L6 30 L18 39 L18 46 L0 41 L-18 46 L-18 39 L-6 30 L-7 9 L-48 21 L-48 12 L-7 -12 L-7 -36 C-7 -43 -5 -50 0 -50Z';
  function arcText(t,r,mid,flip){
    var step=8.6/r;
    for(var i=0;i<t.length;i++){
      var a=mid+(flip?-1:1)*(i-(t.length-1)/2)*step;
      cx.save();cx.translate(Math.cos(a)*r,Math.sin(a)*r);cx.rotate(a+(flip?-1:1)*1.5708);cx.fillText(t[i],0,0);cx.restore();
    }
  }
  // Seeded, so the chalkboard looks the same on every redraw and export.
  var chalk=null;
  window.chalkFill=function(){
    if(!chalk){
      var c=document.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d'),n=7;
      var rnd=function(){n=(n*16807)%2147483647;return n/2147483647};
      x.fillStyle='#1d1b1a';x.fillRect(0,0,1080,1920);
      for(var i=0;i<260;i++){var px=rnd()*1080,py=rnd()*1920,r=40+rnd()*160,g=x.createRadialGradient(px,py,0,px,py,r);
        g.addColorStop(0,rnd()<.5?'rgba(255,255,255,.025)':'rgba(0,0,0,.12)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
      for(var j=0;j<9000;j++){x.fillStyle='rgba(255,255,255,'+(rnd()*.09).toFixed(3)+')';x.fillRect(rnd()*1080,rnd()*1920,1+rnd()*2,1+rnd()*2)}
      chalk=cx.createPattern(c,'no-repeat');
    }
    return chalk;
  };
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
    hat:function(){
      path('M-26 20 C-52 14 -46 -26 -18 -20 C-14 -44 20 -44 22 -20 C48 -28 52 12 28 20 L26 38 L-24 40 Z');
      path('M-24 28 L26 26');
    },
    cloche:function(){
      path('M-42 22 C-40 -30 40 -30 42 22 M-50 24 L50 22 M-44 34 L44 32 M-24 2 C-20 -8 -12 -14 -2 -16');
      cx.beginPath();cx.arc(0,-24,6,0,6.2832);cx.stroke();
    },
    arrow:function(){path('M-26 -90 C30 -70 44 20 -20 72 M-22 46 L-24 76 L8 72')},
    note:function(l){
      cx.shadowColor='rgba(0,0,0,.45)';cx.shadowBlur=22;cx.shadowOffsetY=8;
      fill('M-49 -27 L-36 -30 L-22 -27 L-6 -31 L12 -28 L28 -31 L49 -28 L47 -12 L50 4 L47 18 L49 29 L32 28 L18 31 L0 28 L-18 31 L-34 28 L-48 30 L-46 14 L-50 -2 L-47 -14 Z',l.color);
    },
    label:function(l){
      fill('M-50 -11 L-40 -13 L-20 -12 L2 -14 L26 -12 L49 -13 L46 -8 L50 -5 L47 2 L50 8 L44 12 L20 11 L-4 14 L-28 12 L-48 13 L-45 7 L-50 3 L-46 -4 Z',l.color);
    },
    heartfill:function(l){fill('M0 38 C-16 22 -44 4 -40 -18 C-34 -40 -6 -36 0 -14 C8 -38 38 -36 42 -16 C44 4 16 22 0 38Z',l.color)},
    leaf:function(){leaf(0,0,100,0)},
    basil:function(){leaf(-14,-14,66,-2.3);leaf(20,-8,60,-.5);leaf(-10,20,62,2.5);leaf(16,20,70,.75);leaf(2,0,46,-1.5)},
    tomato:function(){
      cx.strokeStyle='#4c7a23';cx.lineWidth=3;path('M-56 -34 C-20 -44 10 -26 46 2');
      [[-24,-6,23],[14,14,25],[-22,30,20]].forEach(function(t){
        dot(t[0],t[1],t[2],shine(t[0],t[1],t[2],'#ff6a45','#8d0f0a'));
        cx.save();cx.translate(t[0],t[1]-t[2]*.72);fill('M0 0 L-11 -3 L-3 -6 L0 -14 L4 -6 L12 -4 L4 0 L7 8 L0 3 L-7 8Z','#5d8c2a');cx.restore();
      });
    },
    mill:function(){
      var g=cx.createLinearGradient(-26,0,26,0);g.addColorStop(0,'#2a140a');g.addColorStop(.35,'#9a5a2c');g.addColorStop(1,'#2a140a');
      fill('M-16 -60 C-34 -72 -28 -102 0 -102 C28 -102 34 -72 16 -60 C8 -50 12 -44 22 -34 C36 -14 14 8 18 30 C22 52 30 70 30 100 L-30 100 C-30 70 -22 52 -18 30 C-14 8 -36 -14 -22 -34 C-12 -44 -8 -50 -16 -60Z',g);
      dot(0,-104,6,'#c9b089');
    },
    peppers:function(){
      [[-44,2,6],[-28,-6,5],[-16,6,7],[0,-2,5],[12,8,4],[-36,12,4]].forEach(function(p){dot(p[0],p[1],p[2],shine(p[0],p[1],p[2],'#8a6a55','#1f130d'))});
      [[22,0],[28,8],[35,-3],[42,6],[46,-6],[31,14],[18,12]].forEach(function(p){dot(p[0],p[1],1.4,'#eee')});
    },
    lamp:function(){
      var g=cx.createRadialGradient(0,14,4,0,14,75);g.addColorStop(0,'rgba(255,170,60,.55)');g.addColorStop(1,'rgba(255,170,60,0)');dot(0,14,75,g);
      var m=cx.createLinearGradient(-42,0,42,0);m.addColorStop(0,'#0d0b0a');m.addColorStop(.4,'#5a4c40');m.addColorStop(1,'#0d0b0a');
      fill('M-6 -70 L6 -70 L6 -30 C28 -24 40 -6 42 14 L-42 14 C-40 -6 -28 -24 -6 -30Z',m);
      cx.fillStyle='#ffd591';cx.beginPath();cx.ellipse(0,15,36,8,0,0,6.2832);cx.fill();
    },
    corner:function(){path('M-50 50 L-50 -18 Q-50 -50 -18 -50 L50 -50')},
    focus:function(){path('M-50 50 L-50 -50 L50 -50')},
    flash:function(l){fill('M10 -50 L-28 8 L-3 8 L-10 50 L28 -8 L3 -8Z',l.color)},
    gear:function(){
      cx.beginPath();
      for(var i=0;i<32;i++){var a=i/32*6.2832,r=(i%4<2)?46:35;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
      cx.closePath();cx.stroke();cx.beginPath();cx.arc(0,0,15,0,6.2832);cx.stroke();
    },
    zoompill:function(){
      cx.beginPath();cx.roundRect(-48,-25,96,50,25);cx.fillStyle='rgba(0,0,0,.28)';cx.fill();
      cx.globalAlpha*=.6;cx.stroke();
    },
    sweep:function(){path('M-50 11 C-24 -1 12 -9 50 -11')},
    curve:function(){path('M44 -66 C54 -10 14 40 -46 62 M-34 34 L-48 63 L-16 66')},
    dot:function(l){dot(0,0,50,l.color)},
    shutter:function(l){
      var w=cx.lineWidth;cx.lineWidth=w*1.1;cx.beginPath();cx.arc(0,0,47,0,6.2832);cx.stroke();dot(0,0,40,l.color||'#ffffff');
    },
    swap:function(){
      dot(0,0,50,'rgba(30,28,26,.62)');
      path('M-21 -4 C-18 -26 12 -30 22 -10 M23 -23 L22 -9 L9 -11 M21 4 C18 26 -12 30 -22 10 M-23 23 L-22 9 L-9 11');
    },
    plane:function(l){fill(PLANE,l.color)},
    stamp:function(l){
      var w=cx.lineWidth;
      [48,31].forEach(function(r){cx.beginPath();cx.arc(0,0,r,0,6.2832);cx.stroke();cx.lineWidth=w*.6});
      cx.fillStyle=l.color||'#ffffff';cx.textAlign='center';cx.textBaseline='middle';
      cx.font='700 11.5px Arial, sans-serif';
      arcText('TRAVEL',39.5,-1.5708);arcText('MORE',39.5,1.5708,true);
      cx.font='9px sans-serif';cx.fillText('\u2605',-39,3);cx.fillText('\u2605',39,3);
      cx.save();cx.rotate(.65);cx.scale(.34,.34);fill(PLANE,l.color||'#ffffff');cx.restore();
    },
    waves:function(){[-33,-11,11,33].forEach(function(y){path('M-50 '+y+' q12.5 -10 25 0 t25 0 t25 0 t25 0')})},
    tag:function(l){
      var h=100*l.ratio,rad=h*(l.rad||.18);cx.shadowColor='rgba(0,0,0,.3)';cx.shadowBlur=18;cx.shadowOffsetY=6;
      cx.fillStyle=l.color;cx.beginPath();cx.roundRect(-50,-h/2,100,h,rad);cx.fill();
    },
    pin:function(l){fill('M0 50 C-10 30 -36 6 -36 -14 C-36 -62 36 -62 36 -14 C36 6 10 30 0 50Z',l.color);dot(0,-14,13,'#ffffff')},
    rays3:function(){path('M4 -44 L22 -12 M-38 -14 L0 6 M-46 40 L-6 36')},
    route:function(){
      cx.setLineDash([2.6,2.2]);
      path('M-49 -14 C-44 -6 -30 6 -18 7 C-6 8 0 3 14 7 C28 11 34 18 49 12');
    },
    curl:function(){path('M-20 -150 C40 -110 50 -20 12 40 C-10 78 -50 66 -34 40 C-20 20 14 48 -6 150')},
    crown:function(){path('M-34 30 L-46 -30 L-18 -4 L0 -40 L18 -4 L46 -34 L34 24 Z M-32 40 L32 34')},
    ticks:function(){path('M-30 -30 L-24 34 M10 -34 L34 26')},
    oval:function(){path('M-8 -13.6 C22 -17 50 -10 49 1 C48 12 20 14.5 -6 14 C-34 13.5 -50 9 -49 -1 C-48 -11 -30 -14 2 -13')},
    bar:function(l){cx.fillStyle=l.color||'#ffffff';cx.fillRect(-50,-100*l.ratio/2,100,100*l.ratio)},
    // four flip-clock tiles; the digits on top are ordinary text layers
    tiles:function(){
      [-50,-24.5,1,26.5].forEach(function(x){
        cx.fillStyle='rgba(190,190,190,.55)';cx.beginPath();cx.roundRect(x,-18,23.5,36,3);cx.fill();
        cx.fillStyle='rgba(40,40,40,.35)';cx.fillRect(x,-.6,23.5,1.2);
      });
      dot(-43,9,2.2,'#ffffff');
    },
    // plain cover picture for the song sticker
    cover:function(){
      var g=cx.createLinearGradient(-50,-50,50,50);g.addColorStop(0,'#b3141c');g.addColorStop(.55,'#3a0a0d');g.addColorStop(1,'#0c0c0e');
      cx.fillStyle=g;cx.beginPath();cx.roundRect(-50,-55,100,110,8);cx.fill();
      fill('M-6 -34 L18 -22 L6 -10 L26 4 L4 8 L14 34 L-8 14 L-24 24 L-14 0 L-28 -12 L-8 -14Z','rgba(245,245,245,.9)');
    },
    eq:function(l){cx.fillStyle=l.color||'#ffffff';[[-40,50],[-12,90],[16,60],[44,80]].forEach(function(b){cx.fillRect(b[0]-7,45-b[1],14,b[1])})},
    // music player, seasonal and summer pieces
    disc:function(l){
      dot(0,0,50,'#0c0c0e');
      cx.strokeStyle='rgba(255,255,255,.13)';cx.lineWidth=.35;[45,41,37,33,29,25,21].forEach(function(r){cx.beginPath();cx.arc(0,0,r,0,6.2832);cx.stroke()});
      dot(0,0,16,l.color||'#ff6f61');dot(0,0,2.4,'#f4f1ea');
    },
    play:function(l){dot(0,0,50,l.color||'#ffffff');fill('M-13 -22 L24 0 L-13 22Z','#15121f')},
    skip:function(l){fill('M-40 -30 L0 0 L-40 30Z M0 -30 L40 0 L0 30Z M40 -30 L50 -30 L50 30 L40 30Z',l.color||'#ffffff')},
    moon:function(l){fill('M14 -46 C-22 -50 -50 -22 -46 10 C-40 44 -2 58 28 40 C38 34 45 24 48 14 C22 30 -12 20 -20 -6 C-26 -24 -10 -42 14 -46Z',l.color||'#f5d58a')},
    lantern:function(l){
      var c=l.color||'#f5d58a';
      cx.strokeStyle=c;cx.lineWidth=1.6;path('M0 -420 L0 -78');
      var g=cx.createRadialGradient(0,0,4,0,0,90);g.addColorStop(0,'rgba(255,190,80,.5)');g.addColorStop(1,'rgba(255,190,80,0)');dot(0,0,90,g);
      fill('M0 -80 L8 -66 L24 -48 L-24 -48 L-8 -66Z M-24 -46 L24 -46 L38 0 L24 46 L-24 46 L-38 0Z M-20 50 L20 50 L10 66 L-10 66Z',c);
      fill('M-16 -36 L16 -36 L27 0 L16 36 L-16 36 L-27 0Z','#ffb84d');
      cx.lineWidth=2.4;path('M0 -38 L0 38 M-26 0 L26 0');
    },
    star8:function(l){
      cx.fillStyle=l.color||'#f5d58a';cx.beginPath();
      for(var i=0;i<16;i++){var a=i*.3927,r=i%2?38.5:50;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
      cx.closePath();cx.fill();
    },
    // 100 wide, about 30 tall, sitting on its lower edge
    skyline:function(l){
      fill('M-50 15 L-50 2 L-43 2 L-43 -12 L-41.5 -17 L-40 -12 L-40 2 L-30 2 C-30 -6 -24 -8 -22 -11 C-20 -8 -14 -6 -14 2 L-11 2 C-14 -12 -4 -15 0 -22 C4 -15 14 -12 11 2 L14 2 C14 -6 20 -8 22 -11 C24 -8 30 -6 30 2 L40 2 L40 -12 L41.5 -17 L43 -12 L43 2 L50 2 L50 15Z',l.color||'#07091a');
    },
    sun:function(l){dot(0,0,50,l.color||'#ffd166')},
    palm:function(l){
      var c=l.color||'#12463f';
      fill('M-6 50 C-2 20 -2 -4 4 -22 L9 -21 C5 -2 6 22 8 50Z',c);
      fill('M6 -22 C-8 -44 -34 -40 -46 -20 C-26 -30 -10 -28 6 -22Z M6 -22 C6 -46 -14 -54 -32 -48 C-14 -42 -4 -34 6 -22Z M6 -22 C14 -48 36 -50 48 -36 C30 -38 16 -34 6 -22Z M6 -22 C26 -34 46 -20 48 0 C36 -18 22 -22 6 -22Z M6 -22 C-6 -18 -22 -10 -26 8 C-14 -8 -4 -16 6 -22Z',c);
    },
    // filled sea or sand: wavy top edge, 100 wide
    surf:function(l){var h=100*l.ratio/2;fill('M-50 '+(-h+3)+' q12.5 -6 25 0 t25 0 t25 0 t25 0 L50 '+h+' L-50 '+h+'Z',l.color)},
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
    a(l);cx.restore();
  };
})();
