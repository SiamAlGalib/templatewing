/* Soft emoji: Noto Color Emoji for the sticker picker and the canvas */
(function(){
  var ready=false;
  var l=document.createElement('link');
  l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap';
  l.onload=function(){ready=true;redraw()};
  document.head.appendChild(l);
  var s=document.createElement('style');
  s.textContent='.emo button{font-family:"Noto Color Emoji",sans-serif !important}';
  document.head.appendChild(s);
  function redraw(){try{if(typeof draw==='function')draw()}catch(e){}}

  var proto=CanvasRenderingContext2D.prototype;
  var fd=Object.getOwnPropertyDescriptor(proto,'font');
  var SYS=/["']?(Apple Color Emoji|Segoe UI Emoji|Segoe UI Symbol|Noto Color Emoji)["']?\s*,?\s*/gi;
  Object.defineProperty(proto,'font',{
    configurable:true,enumerable:true,
    get:function(){return fd.get.call(this)},
    set:function(v){
      v=String(v).replace(SYS,'').replace(/[,\s]+$/,'');
      var sep=/\d(px|pt|em|rem|%)$/i.test(v)?' ':', ';
      fd.set.call(this,v+sep+'"Noto Color Emoji"');
    }
  });

  var ft=proto.fillText,pending={};
  proto.fillText=function(t){
    try{
      if(ready&&/[^\x00-\x7F]/.test(t)){
        var f='64px "Noto Color Emoji"',k=String(t);
        if(document.fonts&&!document.fonts.check(f,k)&&!pending[k]){
          pending[k]=1;
          document.fonts.load(f,k).then(redraw).catch(function(){});
        }
      }
    }catch(e){}
    return ft.apply(this,arguments);
  };
})();
